import { useEffect, useRef, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Fan,
  Flame,
  Gauge,
  Wind,
  X,
} from 'lucide-react';
import type { ServiceIconKey, ServiceItem } from '../data/services';

interface ServiceDetailsModalProps {
  service: ServiceItem | null;
  onClose: (restoreFocus?: boolean) => void;
  onRequestEstimate: (serviceTitle: string) => void;
}

const SERVICE_ICONS: Record<
  ServiceIconKey,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  wind: Wind,
  fan: Fan,
  gauge: Gauge,
  flame: Flame,
};

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function ServiceDetailsModal({
  service,
  onClose,
  onRequestEstimate,
}: ServiceDetailsModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = Boolean(service);

  // Lock background scrolling cleanly while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isOpen]);

  // Initial focus, Escape closing, and keyboard focus trap inside the modal
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose(true);
        return;
      }

      if (e.key !== 'Tab' || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !dialogRef.current.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !dialogRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  const Icon = service ? SERVICE_ICONS[service.iconKey] : Wind;

  return createPortal(
    <AnimatePresence>
      {service && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
            onClick={() => onClose(true)}
            className="absolute inset-0 bg-[#02120C]/78 backdrop-blur-sm"
          />

          {/* Modal Dialog (bottom sheet on mobile, centered card on tablet/desktop) */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`service-modal-title-${service.id}`}
            aria-describedby={`service-modal-desc-${service.id}`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 36, scale: 0.985 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.985 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.34,
              ease: EASE_CINEMA,
            }}
            className="relative z-10 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-b-0 border-[#C9A45C]/36 bg-gradient-to-br from-[#0F382C]/96 via-[#08241C]/98 to-[#051812]/99 text-[#F7F8F5] shadow-[0_-18px_60px_-16px_rgba(0,0,0,0.8),0_0_48px_-22px_rgba(201,164,92,0.28)] backdrop-blur-xl sm:max-h-[88vh] sm:max-w-[680px] sm:rounded-3xl sm:border-b sm:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85),0_0_48px_-20px_rgba(201,164,92,0.24)]"
          >
            {/* Top metallic gold light catch */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C97D]/70 to-transparent"
            />

            {/* Mobile bottom-sheet pull handle */}
            <div
              aria-hidden="true"
              className="flex shrink-0 justify-center pt-3 sm:hidden"
            >
              <span className="h-1 w-10 rounded-full bg-[#C9A45C]/40" />
            </div>

            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#C9A45C]/20 px-5 pb-4 pt-4 sm:px-8 sm:pb-5 sm:pt-7">
              <div className="flex min-w-0 items-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C9A45C]/42 bg-[#051B14]/90 text-[#E6C97D] shadow-[0_0_24px_-8px_rgba(201,164,92,0.35)] sm:h-13 sm:w-13"
                >
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.65} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C9A45C] tabular-nums">
                      Service {service.number}
                    </span>
                  </div>
                  <h2
                    id={`service-modal-title-${service.id}`}
                    className="mt-0.5 font-display text-[22px] font-bold leading-[1.15] tracking-[-0.025em] text-[#FFFFFF] sm:text-[26px]"
                  >
                    {service.title}
                  </h2>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => onClose(true)}
                aria-label={`Close ${service.title} details`}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/34 bg-[#051B14]/85 text-[#E6C97D] cursor-pointer transition-colors duration-200 hover:border-[#F3DC8A] hover:bg-[#0C3126] hover:text-[#F8E7A8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
              >
                <X className="h-[18px] w-[18px]" strokeWidth={1.85} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6">
              <p
                id={`service-modal-desc-${service.id}`}
                className="text-[15px] leading-[1.72] text-[#DCE6E1]/90 sm:text-[15.5px]"
              >
                {service.description}
              </p>

              {/* What's Included */}
              <div className="mt-7">
                <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                  What&apos;s Included
                </h3>
                <ul className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                  {service.included.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-[#C9A45C]/20 bg-[#051B14]/65 px-3.5 py-3 text-[14px] leading-[1.5] text-[#E6EEEA]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-[#C9A45C]/12 text-[#E6C97D]"
                      >
                        <Check className="h-3 w-3" strokeWidth={2.6} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Benefits */}
              <div className="mt-7 border-t border-[#C9A45C]/16 pt-6">
                <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                  Key Benefits
                </h3>
                <ul className="mt-3.5 space-y-2.5">
                  {service.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 text-[14px] leading-[1.6] text-[#DCE6E1]/90 sm:text-[14.5px]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-[#F3DC8A] to-[#C9A45C]"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex shrink-0 flex-col gap-2.5 border-t border-[#C9A45C]/20 bg-[#051812]/90 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-8 sm:py-5">
              <button
                type="button"
                onClick={() => onClose(true)}
                className="inline-flex h-[48px] w-full items-center justify-center rounded-full border border-[#C9A45C]/45 bg-transparent px-6 text-[14px] font-medium text-[#DFBE74] cursor-pointer transition-colors duration-200 hover:border-[#F3DC8A] hover:bg-[#C9A45C]/10 hover:text-[#F5E2A3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] sm:order-1 sm:w-auto"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onRequestEstimate(service.title)}
                style={{
                  background:
                    'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
                  boxShadow:
                    '0 12px 28px -12px rgba(201, 164, 92, 0.55), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
                }}
                className="group relative inline-flex h-[48px] w-full items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-[14px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap cursor-pointer transition-shadow duration-200 hover:shadow-[0_16px_36px_-10px_rgba(201,164,92,0.68),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#051812] sm:order-2 sm:w-auto"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                />
                <span className="relative z-10">Get a FREE Estimate</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
