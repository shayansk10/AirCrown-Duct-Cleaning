import { useCallback, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ServiceVideo } from './ServiceVideo';
import { ServiceDetailsModal } from './ServiceDetailsModal';
import { SERVICES, type ServiceItem } from '../data/services';

interface ServicesSectionProps {
  onOpenEstimate: (serviceName?: string) => void;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

interface ServiceRowProps {
  service: ServiceItem;
  onOpenEstimate: (serviceName?: string) => void;
  onViewDetails: (service: ServiceItem, triggerEl: HTMLButtonElement | null) => void;
  showDivider: boolean;
}

function ServiceRow({
  service,
  onOpenEstimate,
  onViewDetails,
  showDivider,
}: ServiceRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isVideoRight = service.videoSide === 'right';

  // Subtle compositor-only vertical parallax depth (never scales or crops video)
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });
  const videoParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [18, -18]
  );

  const videoInitialX = isVideoRight ? 28 : -28;
  const textInitialX = isVideoRight ? -24 : 24;

  return (
    <div ref={rowRef} className="relative">
      <div className="grid grid-cols-1 items-center gap-9 md:grid-cols-2 md:gap-10 lg:gap-16 xl:gap-20">
        {/* Video Column: always first on mobile, alternating on tablet/desktop */}
        <motion.div
          style={{ y: videoParallaxY }}
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, x: videoInitialX }
          }
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: EASE_CINEMA }}
          className={`min-w-0 w-full will-change-transform ${
            isVideoRight ? 'order-1 md:order-2' : 'order-1 md:order-1'
          }`}
        >
          <ServiceVideo
            src={service.videoSrc}
            poster={service.posterSrc}
            title={service.title}
            posterAlt={service.posterAlt}
          />
        </motion.div>

        {/* Content Column: always beneath video on mobile, alternating on tablet/desktop */}
        <div
          className={`min-w-0 w-full [perspective:950px] ${
            isVideoRight ? 'order-2 md:order-1' : 'order-2 md:order-2'
          }`}
        >
          <div className={isVideoRight ? 'md:pr-4 lg:pr-8' : 'md:pl-4 lg:pl-8'}>
            {/* Editorial Number + Metallic Gold Hairline */}
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, x: textInitialX }
              }
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.06, ease: EASE_CINEMA }}
              className="mb-5 flex items-center gap-4"
            >
              <span className="font-display text-[13px] font-semibold tracking-[0.22em] text-[#C9A45C] tabular-nums">
                {service.number}
              </span>
              <span
                aria-hidden="true"
                className="h-[1px] w-12 bg-gradient-to-r from-[#C9A45C]/80 to-[#C9A45C]/15"
              />
            </motion.div>

            {/* Service Title with subtle 3D entrance */}
            <motion.h3
              initial={
                prefersReducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 22,
                      rotateX: 18,
                      transformOrigin: '50% 100%',
                    }
              }
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.78, delay: 0.14, ease: EASE_CINEMA }}
              className="font-display text-[clamp(1.75rem,3vw,2.45rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#F7F8F5] [text-wrap:balance]"
            >
              {service.title}
            </motion.h3>

            {/* Service Description */}
            <motion.p
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 18, x: textInitialX * 0.35 }
              }
              whileInView={{ opacity: 1, y: 0, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.76, delay: 0.24, ease: EASE_CINEMA }}
              className="mt-4 max-w-[46ch] text-[15.5px] leading-[1.72] tracking-[0.006em] text-[#DCE6E1]/88 sm:mt-5 sm:text-[16.5px]"
            >
              {service.description}
            </motion.p>

            {/* Semantic crawlable service scope details mirroring the interactive details modal */}
            <div className="sr-only">
              <h4>What&apos;s Included in {service.title}</h4>
              <ul>
                {service.included.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <h4>Key Benefits of {service.title}</h4>
              <ul>
                {service.benefits.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 16 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, delay: 0.34, ease: EASE_CINEMA }}
              className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <motion.button
                type="button"
                aria-label={`Get a FREE ${service.title} estimate`}
                onClick={() => onOpenEstimate(service.title)}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE_CINEMA }}
                style={{
                  background:
                    'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
                  boxShadow:
                    '0 12px 30px -12px rgba(201, 164, 92, 0.5), inset 0 1px 0 rgba(255, 246, 214, 0.55)',
                }}
                className="group relative inline-flex h-[48px] w-full items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-[14px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap shrink-0 cursor-pointer transition-shadow duration-200 hover:shadow-[0_16px_36px_-10px_rgba(201,164,92,0.62),inset_0_1px_0_rgba(255,248,224,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#103D30] sm:w-auto"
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
              </motion.button>

              <motion.button
                type="button"
                aria-label={`View ${service.title} service details`}
                onClick={(e) => onViewDetails(service, e.currentTarget)}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE_CINEMA }}
                className="group inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#C9A45C]/65 bg-transparent px-6 text-[14px] font-medium tracking-[0.015em] text-[#DFBE74] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 hover:border-[#F3DC8A] hover:bg-[#C9A45C]/10 hover:text-[#F5E2A3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#103D30] sm:w-auto"
              >
                <span>View Service Details</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Subtle architectural hairline between service rows */}
      {showDivider && (
        <div
          aria-hidden="true"
          className="mt-16 h-px w-full bg-gradient-to-r from-transparent via-[#C9A45C]/22 to-transparent sm:mt-20 lg:mt-24"
        />
      )}
    </div>
  );
}

export function ServicesSection({ onOpenEstimate }: ServicesSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleViewDetails = useCallback(
    (service: ServiceItem, triggerEl: HTMLButtonElement | null) => {
      lastTriggerRef.current = triggerEl;
      setSelectedService(service);
    },
    []
  );

  const handleCloseModal = useCallback((restoreFocus = true) => {
    setSelectedService(null);
    if (restoreFocus) {
      const trigger = lastTriggerRef.current;
      lastTriggerRef.current = null;
      window.requestAnimationFrame(() => {
        trigger?.focus({ preventScroll: true });
      });
    } else {
      lastTriggerRef.current = null;
    }
  }, []);

  const handleEstimateFromModal = useCallback(
    (serviceTitle: string) => {
      handleCloseModal(false);
      // Let the modal exit cleanly and scroll lock release before scrolling to #contact
      window.requestAnimationFrame(() => {
        onOpenEstimate(serviceTitle);
      });
    },
    [handleCloseModal, onOpenEstimate]
  );

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative w-full scroll-mt-16 overflow-x-clip bg-[#103D30] py-24 sm:py-28 lg:scroll-mt-20 lg:py-36"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #062119 0%, #0D3529 10%, #103D30 48%, #0E372B 82%, #09251D 100%)',
      }}
    >
      {/* Whisper-subtle atmospheric radial light depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-32 left-1/2 h-[540px] w-[1100px] -translate-x-1/2 opacity-30"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.16) 0%, transparent 68%)',
          }}
        />
        <div
          className="absolute top-[46%] -left-48 h-[600px] w-[600px] opacity-25"
          style={{
            background:
              'radial-gradient(circle at center, rgba(121,224,198,0.12) 0%, transparent 68%)',
          }}
        />
        <div
          className="absolute bottom-[8%] -right-40 h-[560px] w-[560px] opacity-25"
          style={{
            background:
              'radial-gradient(circle at center, rgba(201,164,92,0.13) 0%, transparent 68%)',
          }}
        />
      </div>

      {/* Top gold seam softening transition from hero section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/30 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-12">
        {/* Section Header */}
        <div className="mx-auto max-w-[700px] text-center [perspective:950px]">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.68, ease: EASE_CINEMA }}
            className="mb-5 flex items-center justify-center gap-3.5"
          >
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#C9A45C]"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C] sm:text-[12px]">
              OUR EXPERTISE
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A45C]"
            />
          </motion.div>

          <motion.h2
            id="services-heading"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 26, rotateX: 16, transformOrigin: '50% 100%' }
            }
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.85, delay: 0.08, ease: EASE_CINEMA }}
            className="font-display text-[clamp(2.15rem,4.4vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#F7F8F5] [text-wrap:balance]"
          >
            Complete Care for Your Home.
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.78, delay: 0.18, ease: EASE_CINEMA }}
            className="mx-auto mt-5 max-w-[580px] text-[15.5px] leading-[1.7] text-[#DCE6E1]/85 sm:text-[17px]"
          >
            Professional home ventilation cleaning, air duct care, and comfort
            services to help keep your home cleaner and more comfortable.
          </motion.p>
        </div>

        {/* Alternating 4-Service Rows */}
        <div className="mt-16 space-y-16 sm:mt-20 sm:space-y-20 lg:mt-24 lg:space-y-24">
          {SERVICES.map((service, idx) => (
            <ServiceRow
              key={service.number}
              service={service}
              onOpenEstimate={onOpenEstimate}
              onViewDetails={handleViewDetails}
              showDivider={idx < SERVICES.length - 1}
            />
          ))}
        </div>
      </div>

      {/* Single Reusable Service Details Modal */}
      <ServiceDetailsModal
        service={selectedService}
        onClose={handleCloseModal}
        onRequestEstimate={handleEstimateFromModal}
      />
    </section>
  );
}
