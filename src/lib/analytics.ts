/**
 * Optional Google Analytics 4 preparation.
 *
 * Strictly inactive unless a valid GA4 Measurement ID (e.g. G-XXXXXXXXXX)
 * is provided via the VITE_GA4_MEASUREMENT_ID environment variable.
 * No placeholder IDs or tracking requests are emitted when unconfigured.
 */

const GA4_ID_PATTERN = /^G-[A-Z0-9]{6,14}$/i;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

function getValidMeasurementId(): string {
  const raw = (import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined)?.trim();
  if (!raw) return '';
  if (/^G-X+$/i.test(raw)) return '';
  return GA4_ID_PATTERN.test(raw) ? raw : '';
}

export function initAnalytics(): void {
  if (typeof window === 'undefined' || initialized) return;
  const measurementId = getValidMeasurementId();
  if (!measurementId) return;

  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
    measurementId
  )}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
  });
}

export function trackPageView(path: string, title: string): void {
  if (typeof window === 'undefined' || !initialized || !window.gtag) return;
  const measurementId = getValidMeasurementId();
  if (!measurementId) return;

  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title,
    page_location: window.location.href,
  });
}

/**
 * Ready for future conversion tracking once GA4 is configured.
 * Not automatically fired until a valid VITE_GA4_MEASUREMENT_ID is set.
 */
export function trackEstimateEvent(serviceName: string): void {
  if (typeof window === 'undefined' || !initialized || !window.gtag) return;
  window.gtag('event', 'generate_lead', {
    service_requested: serviceName,
  });
}
