import { CONTACT_CONFIG } from './contact';
import { FAQ_ITEMS } from '../data/faq';
import { SERVICES } from '../data/services';

export const BRAND_NAME = 'Air Crown Duct Cleaning';
export const BRAND_TAGLINE = 'Cleaner Ducts. Fresher Homes.';
export const OG_IMAGE_PATH = '/og-image.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT =
  'Air Crown Duct Cleaning — Cleaner Ducts. Fresher Homes. Air Ducts, Dryer Vents, HVAC, and Chimneys.';

export const LOGO_PUBLIC_PATH =
  '/assets/aistudio/Air_Crown_Duct_Cleaning_Emblem_fdbe7c47.png';

export function normalizeSiteUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export interface RouteSeoMeta {
  path: '/' | '/privacy-policy' | '/terms-and-conditions';
  title: string;
  description: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  priority: string;
}

export const ROUTE_SEO: Record<RouteSeoMeta['path'], RouteSeoMeta> = {
  '/': {
    path: '/',
    title: 'Air Crown Duct Cleaning | Air Duct & Dryer Vent Cleaning',
    description:
      'Professional air duct cleaning, dryer vent cleaning, HVAC services, and chimney cleaning. Request your FREE estimate from Air Crown Duct Cleaning today.',
    changefreq: 'weekly',
    priority: '1.0',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy | Air Crown Duct Cleaning',
    description:
      'Learn how Air Crown Duct Cleaning collects, uses, and handles information submitted through our website and estimate request form, including EmailJS processing.',
    changefreq: 'yearly',
    priority: '0.3',
  },
  '/terms-and-conditions': {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions | Air Crown Duct Cleaning',
    description:
      'Review the Terms & Conditions for Air Crown Duct Cleaning, covering website use, FREE estimate requests, scheduling, and home service terms.',
    changefreq: 'yearly',
    priority: '0.3',
  },
};

export function getConfiguredSiteUrl(): string {
  return normalizeSiteUrl(import.meta.env.VITE_SITE_URL as string | undefined);
}

export function buildAbsoluteUrl(siteUrl: string, path: string): string {
  if (!siteUrl) return '';
  const cleanPath = path === '/' ? '/' : path.replace(/\/+$/, '');
  return `${siteUrl}${cleanPath}`;
}

export function buildHomeStructuredData(siteUrl: string) {
  const homeUrl = siteUrl ? `${siteUrl}/` : undefined;
  const orgId = siteUrl ? `${siteUrl}/#organization` : '#organization';
  const websiteId = siteUrl ? `${siteUrl}/#website` : '#website';
  const logoUrl = siteUrl ? `${siteUrl}${LOGO_PUBLIC_PATH}` : undefined;
  const imageUrl = siteUrl ? `${siteUrl}${OG_IMAGE_PATH}` : undefined;

  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': orgId,
    name: BRAND_NAME,
    slogan: BRAND_TAGLINE,
    description:
      'Air Crown Duct Cleaning provides professional residential air duct cleaning, dryer vent cleaning, HVAC services, and chimney cleaning.',
    sameAs: [CONTACT_CONFIG.instagramUrl],
  };

  if (homeUrl) organization.url = homeUrl;
  if (logoUrl) {
    organization.logo = {
      '@type': 'ImageObject',
      url: logoUrl,
    };
  }
  if (imageUrl) {
    organization.image = imageUrl;
  }

  const website: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: BRAND_NAME,
    description: ROUTE_SEO['/'].description,
    inLanguage: 'en-US',
    publisher: { '@id': orgId },
  };
  if (homeUrl) website.url = homeUrl;

  const serviceNodes = SERVICES.map((service) => {
    const node: Record<string, unknown> = {
      '@type': 'Service',
      '@id': siteUrl ? `${siteUrl}/#service-${service.id}` : `#service-${service.id}`,
      name: service.title,
      serviceType: service.serviceType,
      description: service.description,
      provider: { '@id': orgId },
      offers: {
        '@type': 'Offer',
        name: `FREE ${service.title} Estimate`,
        price: '0',
        priceCurrency: 'USD',
        description: `Request a FREE estimate for ${service.title.toLowerCase()}. Final service pricing depends on scope and property conditions.`,
      },
    };
    if (siteUrl) {
      node.url = `${siteUrl}/#services`;
    }
    return node;
  });

  const faqNode: Record<string, unknown> = {
    '@type': 'FAQPage',
    '@id': siteUrl ? `${siteUrl}/#faq` : '#faq',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organization, website, ...serviceNodes, faqNode],
  };
}

export function buildLegalStructuredData(
  route: RouteSeoMeta,
  siteUrl: string
) {
  const orgId = siteUrl ? `${siteUrl}/#organization` : '#organization';
  const pageUrl = buildAbsoluteUrl(siteUrl, route.path);

  const webPage: Record<string, unknown> = {
    '@type': 'WebPage',
    name: route.title,
    description: route.description,
    inLanguage: 'en-US',
    isPartOf: {
      '@id': siteUrl ? `${siteUrl}/#website` : '#website',
    },
    publisher: {
      '@type': 'Organization',
      '@id': orgId,
      name: BRAND_NAME,
      sameAs: [CONTACT_CONFIG.instagramUrl],
    },
  };

  if (pageUrl) {
    webPage['@id'] = `${pageUrl}#webpage`;
    webPage.url = pageUrl;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [webPage],
  };
}

function upsertMetaTag(
  selector: string,
  attributes: Record<string, string>,
  content: string
) {
  const existing = document.head.querySelectorAll(selector);
  if (existing.length > 0) {
    existing[0].setAttribute('content', content);
    // Prevent duplicate metadata tags
    for (let i = 1; i < existing.length; i++) {
      existing[i].remove();
    }
    return;
  }
  const el = document.createElement('meta');
  for (const [key, value] of Object.entries(attributes)) {
    el.setAttribute(key, value);
  }
  el.setAttribute('content', content);
  document.head.appendChild(el);
}

function removeMetaTag(selector: string) {
  document.head.querySelectorAll(selector).forEach((node) => node.remove());
}

function syncCanonicalLink(href: string) {
  const existing = document.head.querySelectorAll('link[rel="canonical"]');
  if (!href) {
    existing.forEach((node) => node.remove());
    return;
  }
  if (existing.length > 0) {
    existing[0].setAttribute('href', href);
    // Prevent duplicate canonical URLs
    for (let i = 1; i < existing.length; i++) {
      existing[i].remove();
    }
    return;
  }
  const link = document.createElement('link');
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', href);
  document.head.appendChild(link);
}

export function applyRouteSeo(route: RouteSeoMeta) {
  const siteUrl = getConfiguredSiteUrl();
  const canonicalUrl = buildAbsoluteUrl(siteUrl, route.path);
  const ogImageUrl = siteUrl ? `${siteUrl}${OG_IMAGE_PATH}` : OG_IMAGE_PATH;

  document.title = route.title;

  upsertMetaTag('meta[name="description"]', { name: 'description' }, route.description);
  upsertMetaTag('meta[property="og:title"]', { property: 'og:title' }, route.title);
  upsertMetaTag(
    'meta[property="og:description"]',
    { property: 'og:description' },
    route.description
  );
  upsertMetaTag('meta[property="og:site_name"]', { property: 'og:site_name' }, BRAND_NAME);
  upsertMetaTag('meta[property="og:type"]', { property: 'og:type' }, 'website');
  upsertMetaTag('meta[property="og:locale"]', { property: 'og:locale' }, 'en_US');
  upsertMetaTag('meta[property="og:image"]', { property: 'og:image' }, ogImageUrl);
  upsertMetaTag(
    'meta[property="og:image:width"]',
    { property: 'og:image:width' },
    String(OG_IMAGE_WIDTH)
  );
  upsertMetaTag(
    'meta[property="og:image:height"]',
    { property: 'og:image:height' },
    String(OG_IMAGE_HEIGHT)
  );
  upsertMetaTag(
    'meta[property="og:image:alt"]',
    { property: 'og:image:alt' },
    OG_IMAGE_ALT
  );

  upsertMetaTag(
    'meta[name="twitter:card"]',
    { name: 'twitter:card' },
    'summary_large_image'
  );
  upsertMetaTag('meta[name="twitter:title"]', { name: 'twitter:title' }, route.title);
  upsertMetaTag(
    'meta[name="twitter:description"]',
    { name: 'twitter:description' },
    route.description
  );
  upsertMetaTag('meta[name="twitter:image"]', { name: 'twitter:image' }, ogImageUrl);
  upsertMetaTag(
    'meta[name="twitter:image:alt"]',
    { name: 'twitter:image:alt' },
    OG_IMAGE_ALT
  );

  if (canonicalUrl) {
    upsertMetaTag('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    syncCanonicalLink(canonicalUrl);
  } else {
    removeMetaTag('meta[property="og:url"]');
    syncCanonicalLink('');
  }
}
