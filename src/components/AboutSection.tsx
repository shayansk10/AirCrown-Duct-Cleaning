import { type ComponentType } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  HeartHandshake,
  MessageSquareText,
  SearchCheck,
} from 'lucide-react';

interface AboutSectionProps {
  onOpenEstimate: () => void;
}

interface CoreValueItem {
  id: string;
  label: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

const CORE_VALUES: CoreValueItem[] = [
  {
    id: 'quality-workmanship',
    label: 'Quality Workmanship',
    Icon: Award,
  },
  {
    id: 'customer-focused-service',
    label: 'Customer-Focused Service',
    Icon: HeartHandshake,
  },
  {
    id: 'transparent-communication',
    label: 'Transparent Communication',
    Icon: MessageSquareText,
  },
  {
    id: 'attention-to-detail',
    label: 'Attention to Detail',
    Icon: SearchCheck,
  },
];

const LOGO_SRC = '/assets/optimized/logo-256.webp';
const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function AboutSection({ onOpenEstimate }: AboutSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative w-full scroll-mt-[76px] overflow-x-clip bg-[#08261D] py-20 sm:py-24 lg:scroll-mt-[86px] lg:py-32"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #021810 0%, #062119 16%, #0B3025 52%, #08271E 82%, #062119 100%)',
      }}
    >
      {/* Subtle golden ambient lighting (lightweight, compositor-only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-24 left-[18%] h-[460px] w-[560px] -translate-x-1/2 opacity-28"
          style={{
            background:
              'radial-gradient(circle at center, rgba(201,164,92,0.18) 0%, transparent 66%)',
          }}
        />
        <div
          className="absolute bottom-[-60px] right-[8%] h-[420px] w-[520px] opacity-22"
          style={{
            background:
              'radial-gradient(circle at center, rgba(201,164,92,0.14) 0%, transparent 68%)',
          }}
        />
      </div>

      {/* Top thin metallic gold seam transitioning from hero section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/35 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
          {/* Left Column: Original Air Crown Logo in Glassmorphism Container */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: EASE_CINEMA }}
            className="flex justify-center lg:col-span-5"
          >
            <div className="relative w-full max-w-[380px] overflow-hidden rounded-3xl border border-[#C9A45C]/30 bg-gradient-to-br from-[#0F392D]/68 via-[#08241C]/78 to-[#051812]/88 px-8 py-12 text-center shadow-[0_28px_72px_-28px_rgba(0,0,0,0.78),0_0_40px_-18px_rgba(201,164,92,0.2)] backdrop-blur-md sm:max-w-[420px] sm:px-10 sm:py-14">
              {/* Top metallic light catch */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C97D]/65 to-transparent"
              />
              {/* Bottom subtle gold accent */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-14 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/30 to-transparent"
              />
              {/* Soft inner halo behind the emblem */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-[56%] rounded-full opacity-55"
                style={{
                  background:
                    'radial-gradient(circle at center, rgba(201,164,92,0.2) 0%, transparent 66%)',
                }}
              />

              <div className="relative mx-auto flex h-[196px] w-[196px] items-center justify-center rounded-full p-2 ring-1 ring-[#C9A45C]/45 shadow-[0_0_44px_rgba(201,164,92,0.22)] sm:h-[224px] sm:w-[224px] lg:h-[244px] lg:w-[244px]">
                <div className="h-full w-full overflow-hidden rounded-full ring-1 ring-[#E6C97D]/35">
                  <img
                    src={LOGO_SRC}
                    width={256}
                    height={256}
                    alt="Air Crown Duct Cleaning official logo"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="relative mt-7">
                <p className="font-display text-[19px] font-semibold tracking-[0.03em] text-[#F7F8F5] sm:text-[21px]">
                  Air Crown Duct Cleaning
                </p>
                <div
                  aria-hidden="true"
                  className="mx-auto my-3 h-px w-12 bg-gradient-to-r from-transparent via-[#C9A45C]/70 to-transparent"
                />
                <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-[#DFBE74]">
                  Cleaner Ducts. Fresher Homes.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: About Us Narrative, Core Values & Estimate CTA */}
          <div className="lg:col-span-7">
            {/* Eyebrow Label */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: EASE_CINEMA }}
              className="mb-5 flex items-center gap-3.5"
            >
              <span
                aria-hidden="true"
                className="h-[1px] w-8 bg-gradient-to-r from-[#C9A45C] to-[#C9A45C]/40"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C] sm:text-[12px]">
                WHO WE ARE
              </span>
            </motion.div>

            {/* Main H2 Heading */}
            <motion.h2
              id="about-heading"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.78, delay: 0.06, ease: EASE_CINEMA }}
              className="font-display text-[clamp(2rem,3.9vw,3.2rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#F7F8F5] [text-wrap:balance]"
            >
              Cleaner Homes. Fresher Air. Professional Care.
            </motion.h2>

            {/* Description Copy */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.74, delay: 0.14, ease: EASE_CINEMA }}
              className="mt-6 space-y-4 text-[15.5px] leading-[1.75] text-[#DCE6E1]/88 sm:text-[16.5px]"
            >
              <p>
                At Air Crown Duct Cleaning, we believe every homeowner deserves a
                clean, comfortable, and well-maintained living environment.
              </p>
              <p>
                We provide professional air duct cleaning, dryer vent cleaning,
                HVAC services, and chimney cleaning, with a focus on quality
                workmanship, attention to detail, and customer satisfaction.
              </p>
              <p>
                Our mission is to make professional home cleaning services
                convenient, reliable, and straightforward for homeowners.
              </p>
            </motion.div>

            {/* Our Core Values */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.74, delay: 0.2, ease: EASE_CINEMA }}
              className="mt-9 border-t border-[#C9A45C]/18 pt-7"
            >
              <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                Our Core Values
              </h3>

              <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                {CORE_VALUES.map(({ id, label, Icon }) => (
                  <li
                    key={id}
                    className="group flex items-center gap-3.5 rounded-2xl border border-[#C9A45C]/22 bg-gradient-to-br from-[#0E362A]/58 to-[#061D16]/72 px-4 py-3.5 transition-colors duration-200 hover:border-[#E6C97D]/48"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A45C]/34 bg-[#051B14]/90 text-[#E6C97D] transition-colors duration-200 group-hover:border-[#E6C97D]/65 group-hover:text-[#F5E2A3]"
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.65} />
                    </span>
                    <span className="font-display text-[14.5px] font-medium tracking-[-0.01em] text-[#F7F8F5] sm:text-[15px]">
                      {label}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Primary CTA Button */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.26, ease: EASE_CINEMA }}
              className="mt-9"
            >
              <motion.button
                type="button"
                onClick={onOpenEstimate}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE_CINEMA }}
                style={{
                  background:
                    'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
                  boxShadow:
                    '0 14px 34px -12px rgba(201, 164, 92, 0.52), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
                }}
                className="group relative inline-flex h-[52px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 text-[14.5px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap cursor-pointer transition-shadow duration-200 hover:shadow-[0_18px_40px_-10px_rgba(201,164,92,0.65),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08261D] sm:w-auto"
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
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
