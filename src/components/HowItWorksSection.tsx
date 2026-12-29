import { useRef, type ComponentType } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import {
  ArrowUpRight,
  CalendarCheck,
  ClipboardList,
  Home,
  Wrench,
} from 'lucide-react';

interface HowItWorksSectionProps {
  onOpenEstimate: () => void;
}

interface ProcessStep {
  number: string;
  label: string;
  title: string;
  description: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

const STEPS: ProcessStep[] = [
  {
    number: '01',
    label: 'Step 01',
    title: 'Request a FREE Estimate',
    description:
      'Tell us which service you need and provide your ZIP code to request an estimate.',
    Icon: ClipboardList,
  },
  {
    number: '02',
    label: 'Step 02',
    title: 'Schedule Your Service',
    description:
      'Choose a convenient date and time for your appointment.',
    Icon: CalendarCheck,
  },
  {
    number: '03',
    label: 'Step 03',
    title: 'Professional Service',
    description:
      'Our team arrives at your location and performs the requested service using appropriate professional equipment.',
    Icon: Wrench,
  },
  {
    number: '04',
    label: 'Step 04',
    title: 'Enjoy Your Home',
    description:
      'Enjoy a cleaner, better-maintained, and more comfortable home.',
    Icon: Home,
  },
];

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

interface DesktopStepProps {
  step: ProcessStep;
  index: number;
  progress: MotionValue<number>;
  prefersReducedMotion: boolean;
}

function DesktopStep({
  step,
  index,
  progress,
  prefersReducedMotion,
}: DesktopStepProps) {
  const { Icon } = step;
  // Activate sequentially as the connecting gold line passes each step (0, 0.33, 0.66, 1)
  const threshold = index / (STEPS.length - 1);
  const start = Math.max(0, threshold - 0.14);
  const end = Math.min(1, threshold + 0.04);

  const glowOpacity = useTransform(progress, [start, end], [0, 1]);
  const borderHighlight = useTransform(
    progress,
    [start, end],
    ['rgba(201, 164, 92, 0.28)', 'rgba(230, 201, 125, 0.9)']
  );
  const iconColor = useTransform(
    progress,
    [start, end],
    ['rgba(201, 164, 92, 0.72)', 'rgba(243, 220, 138, 1)']
  );

  return (
    <div className="relative flex flex-col items-center px-4 text-center xl:px-5 [perspective:900px]">
      {/* Large subtle background step number */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none font-display text-[88px] font-bold leading-none tracking-[-0.04em] text-[#C9A45C]/[0.075] xl:text-[100px] -mb-9"
      >
        {step.number}
      </span>

      {/* Circular Step Indicator */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{
          duration: 0.7,
          delay: prefersReducedMotion ? 0 : index * 0.1,
          ease: EASE_CINEMA,
        }}
        className="relative z-10 flex h-[72px] w-[72px] shrink-0 items-center justify-center"
      >
        {/* Sequential golden activation halo */}
        <motion.span
          aria-hidden="true"
          style={prefersReducedMotion ? { opacity: 0.6 } : { opacity: glowOpacity }}
          className="pointer-events-none absolute -inset-2.5 rounded-full bg-[radial-gradient(circle,rgba(230,201,125,0.28)_0%,rgba(201,164,92,0.08)_52%,transparent_72%)]"
        />

        {/* Outer ring */}
        <motion.div
          style={
            prefersReducedMotion
              ? { borderColor: 'rgba(230, 201, 125, 0.65)' }
              : { borderColor: borderHighlight }
          }
          className="relative flex h-full w-full items-center justify-center rounded-full border bg-[#072219] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(246,226,156,0.16)]"
        >
          <motion.span
            style={
              prefersReducedMotion
                ? { color: 'rgba(243, 220, 138, 1)' }
                : { color: iconColor }
            }
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -2, 0] }
            }
            transition={{
              repeat: Infinity,
              duration: 5.2 + index * 0.5,
              delay: index * 0.3,
              ease: 'easeInOut',
            }}
            className="flex items-center justify-center"
          >
            <Icon className="h-[26px] w-[26px]" strokeWidth={1.5} />
          </motion.span>
        </motion.div>
      </motion.div>

      {/* Step Content */}
      <motion.div
        initial={
          prefersReducedMotion
            ? false
            : { opacity: 0, y: 20, rotateX: 12, transformOrigin: '50% 0%' }
        }
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{
          duration: 0.78,
          delay: prefersReducedMotion ? 0 : 0.1 + index * 0.1,
          ease: EASE_CINEMA,
        }}
        className="mt-7 flex flex-col items-center"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C9A45C]">
          {step.label}
        </span>
        <h3 className="mt-2.5 font-display text-[19px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#F7F8F5] [text-wrap:balance] xl:text-[20px]">
          {step.title}
        </h3>
        <p className="mt-3 max-w-[260px] text-[14.5px] leading-[1.68] text-[#DCE6E1]/82">
          {step.description}
        </p>
      </motion.div>
    </div>
  );
}

interface MobileStepProps {
  step: ProcessStep;
  index: number;
  isLast: boolean;
  progress: MotionValue<number>;
  prefersReducedMotion: boolean;
}

function MobileStep({
  step,
  index,
  isLast,
  progress,
  prefersReducedMotion,
}: MobileStepProps) {
  const { Icon } = step;
  const stepThreshold = index / (STEPS.length - 1);
  const glowStart = Math.max(0, stepThreshold - 0.14);
  const glowEnd = Math.min(1, stepThreshold + 0.04);

  const segmentStart = index / (STEPS.length - 1);
  const segmentEnd = (index + 1) / (STEPS.length - 1);

  const glowOpacity = useTransform(progress, [glowStart, glowEnd], [0, 1]);
  const borderHighlight = useTransform(
    progress,
    [glowStart, glowEnd],
    ['rgba(201, 164, 92, 0.28)', 'rgba(230, 201, 125, 0.9)']
  );
  const segmentScaleY = useTransform(progress, [segmentStart, segmentEnd], [0, 1]);

  return (
    <div className={`relative flex gap-6 sm:gap-8 ${isLast ? '' : 'pb-12 sm:pb-14'}`}>
      {/* Vertical connecting rail between circle centers (no trailing line after Step 04) */}
      {!isLast && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[27.5px] top-[56px] w-[1px] bg-[#C9A45C]/20 sm:left-[31.5px] sm:top-[64px]"
        >
          <motion.div
            style={
              prefersReducedMotion
                ? { scaleY: 1 }
                : { scaleY: segmentScaleY }
            }
            className="h-full w-full origin-top bg-gradient-to-b from-[#E6C97D] via-[#C9A45C] to-[#E6C97D] shadow-[0_0_10px_rgba(230,201,125,0.5)]"
          />
        </div>
      )}

      {/* Left Circular Step Indicator */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65, ease: EASE_CINEMA }}
        className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center sm:h-16 sm:w-16"
      >
        <motion.span
          aria-hidden="true"
          style={prefersReducedMotion ? { opacity: 0.55 } : { opacity: glowOpacity }}
          className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(230,201,125,0.26)_0%,transparent_72%)]"
        />
        <motion.div
          style={
            prefersReducedMotion
              ? { borderColor: 'rgba(230, 201, 125, 0.65)' }
              : { borderColor: borderHighlight }
          }
          className="relative flex h-full w-full items-center justify-center rounded-full border bg-[#072219] text-[#E6C97D] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(246,226,156,0.16)]"
        >
          <Icon className="h-[22px] w-[22px] sm:h-6 sm:w-6" strokeWidth={1.55} />
        </motion.div>
      </motion.div>

      {/* Right Step Content */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.72, delay: prefersReducedMotion ? 0 : 0.08, ease: EASE_CINEMA }}
        className="relative min-w-0 flex-1 pt-0.5 sm:pt-1"
      >
        {/* Subtle background step number */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 right-0 select-none font-display text-[68px] font-bold leading-none tracking-[-0.04em] text-[#C9A45C]/[0.07] sm:text-[78px]"
        >
          {step.number}
        </span>

        <span className="relative z-10 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C9A45C]">
          {step.label}
        </span>
        <h3 className="relative z-10 mt-1.5 font-display text-[19px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#F7F8F5] sm:text-[21px]">
          {step.title}
        </h3>
        <p className="relative z-10 mt-2.5 max-w-[46ch] text-[15px] leading-[1.68] text-[#DCE6E1]/82 sm:text-[15.5px]">
          {step.description}
        </p>
      </motion.div>
    </div>
  );
}

export function HowItWorksSection({ onOpenEstimate }: HowItWorksSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const desktopTimelineRef = useRef<HTMLDivElement>(null);
  const mobileTimelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: desktopRaw } = useScroll({
    target: desktopTimelineRef,
    offset: ['start 82%', 'end 58%'],
  });
  const desktopProgress = useSpring(desktopRaw, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: mobileRaw } = useScroll({
    target: mobileTimelineRef,
    offset: ['start 80%', 'end 62%'],
  });
  const mobileProgress = useSpring(mobileRaw, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative w-full overflow-x-clip bg-[#061C16] py-24 sm:py-28 lg:py-36"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #061C16 0%, #0A2B21 26%, #0D3529 58%, #072119 100%)',
      }}
    >
      {/* Subtle atmospheric lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute top-[44%] left-1/2 h-[420px] w-[1120px] -translate-x-1/2 -translate-y-1/2 opacity-30"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.16) 0%, transparent 68%)',
          }}
        />
        <div
          className="absolute -bottom-24 left-1/2 h-[360px] w-[860px] -translate-x-1/2 opacity-22"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(16,61,48,0.7) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Top subtle gold divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/28 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-12">
        {/* Section Header */}
        <div className="mx-auto max-w-[720px] text-center [perspective:950px]">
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
              SIMPLE. SEAMLESS. PROFESSIONAL.
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A45C]"
            />
          </motion.div>

          <motion.h2
            id="how-it-works-heading"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 24, rotateX: 16, transformOrigin: '50% 100%' }
            }
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.85, delay: 0.08, ease: EASE_CINEMA }}
            className="font-display text-[clamp(2.1rem,4.3vw,3.45rem)] font-bold leading-[1.09] tracking-[-0.03em] text-[#F7F8F5] [text-wrap:balance]"
          >
            A Cleaner Home in 4 Simple Steps.
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.78, delay: 0.18, ease: EASE_CINEMA }}
            className="mx-auto mt-5 max-w-[600px] text-[15.5px] leading-[1.7] text-[#DCE6E1]/85 sm:text-[17px]"
          >
            From your first inquiry to the completion of your service, we make the
            entire process simple and convenient.
          </motion.p>
        </div>

        {/* Desktop Horizontal 4-Step Timeline */}
        <div
          ref={desktopTimelineRef}
          className="relative mt-20 hidden lg:block xl:mt-24"
        >
          {/* Continuous golden connecting line precisely aligned from center of Step 01 to center of Step 04 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[88px] h-[1px] bg-[#C9A45C]/22 xl:top-[100px]"
          >
            <motion.div
              style={
                prefersReducedMotion
                  ? { scaleX: 1 }
                  : { scaleX: desktopProgress }
              }
              className="h-full w-full origin-left bg-gradient-to-r from-[#B8903D] via-[#F0D58C] to-[#C9A45C] shadow-[0_0_12px_rgba(230,201,125,0.65)]"
            />
          </div>

          <div className="grid grid-cols-4 gap-0">
            {STEPS.map((step, index) => (
              <DesktopStep
                key={step.number}
                step={step}
                index={index}
                progress={desktopProgress}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        </div>

        {/* Mobile & Tablet Vertical Timeline */}
        <div
          ref={mobileTimelineRef}
          className="mx-auto mt-14 max-w-[540px] lg:hidden sm:mt-16"
        >
          {STEPS.map((step, index) => (
            <MobileStep
              key={step.number}
              step={step}
              index={index}
              isLast={index === STEPS.length - 1}
              progress={mobileProgress}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* Centered Metallic Gold Call to Action */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75, delay: 0.16, ease: EASE_CINEMA }}
          className="mt-16 flex justify-center sm:mt-20 lg:mt-24"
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
                '0 14px 36px -12px rgba(201, 164, 92, 0.52), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
            }}
            className="group relative inline-flex h-[52px] items-center justify-center gap-2 overflow-hidden rounded-full px-9 text-[15px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap shrink-0 cursor-pointer transition-shadow duration-200 hover:shadow-[0_18px_42px_-10px_rgba(201,164,92,0.65),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#072119]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
            />
            <span className="relative z-10">Book Your Service</span>
            <ArrowUpRight
              aria-hidden="true"
              className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
