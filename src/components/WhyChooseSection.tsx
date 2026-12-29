import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  ArrowUpRight,
  CalendarClock,
  Crown,
  HeartHandshake,
  Home,
  ReceiptText,
  Wrench,
} from 'lucide-react';

interface WhyChooseSectionProps {
  onOpenEstimate: () => void;
}

interface FeatureItem {
  id: string;
  title: string;
  description: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

const FEATURES: FeatureItem[] = [
  {
    id: 'professional-service',
    title: 'Professional Service',
    description: 'Care and attention to detail in every service.',
    Icon: Crown,
  },
  {
    id: 'professional-equipment',
    title: 'Professional Equipment',
    description: 'Specialized tools designed for effective cleaning.',
    Icon: Wrench,
  },
  {
    id: 'transparent-pricing',
    title: 'Transparent Pricing',
    description: 'Clear estimates before service begins.',
    Icon: ReceiptText,
  },
  {
    id: 'convenient-home-service',
    title: 'Convenient Home Service',
    description: 'Professional care delivered directly to your doorstep.',
    Icon: Home,
  },
  {
    id: 'flexible-scheduling',
    title: 'Flexible Scheduling',
    description: 'Service appointments that fit your routine.',
    Icon: CalendarClock,
  },
  {
    id: 'customer-focused-care',
    title: 'Customer-Focused Care',
    description: 'Your comfort and satisfaction are our priorities.',
    Icon: HeartHandshake,
  },
];

// Deterministic ambient gold dust motes (lightweight, compositor-only)
const AMBIENT_PARTICLES = [
  { left: '7%', top: '18%', size: 3, duration: 9.5, delay: 0.2 },
  { left: '16%', top: '68%', size: 2, duration: 11, delay: 1.4 },
  { left: '24%', top: '32%', size: 2.5, duration: 8.5, delay: 0.8 },
  { left: '34%', top: '82%', size: 3, duration: 12, delay: 2.1 },
  { left: '46%', top: '14%', size: 2, duration: 10.2, delay: 0.5 },
  { left: '54%', top: '58%', size: 2.5, duration: 9.8, delay: 1.9 },
  { left: '63%', top: '24%', size: 3, duration: 11.6, delay: 0.3 },
  { left: '72%', top: '76%', size: 2, duration: 8.9, delay: 1.1 },
  { left: '81%', top: '38%', size: 2.5, duration: 10.5, delay: 2.4 },
  { left: '90%', top: '20%', size: 2, duration: 9.2, delay: 0.7 },
  { left: '88%', top: '70%', size: 3, duration: 12.2, delay: 1.6 },
  { left: '12%', top: '44%', size: 2, duration: 10.8, delay: 2.8 },
] as const;

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

function useSupportsHover(): boolean {
  const [supportsHover, setSupportsHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setSupportsHover(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  return supportsHover;
}

interface FeatureCardProps {
  feature: FeatureItem;
  index: number;
  enableHoverEffects: boolean;
  prefersReducedMotion: boolean;
}

function FeatureCard({
  feature,
  index,
  enableHoverEffects,
  prefersReducedMotion,
}: FeatureCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { Icon } = feature;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24, mass: 0.6 });
  const hoverSpot = useMotionTemplate`radial-gradient(280px circle at ${glowX}% ${glowY}%, rgba(201, 164, 92, 0.14), transparent 70%)`;

  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableHoverEffects || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRotateY.set((px - 0.5) * 8);
    rawRotateX.set((0.5 - py) * 8);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const handleMouseLeave = () => {
    if (!enableHoverEffects) return;
    setIsHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.72,
        delay: prefersReducedMotion ? 0 : (index % 3) * 0.08 + Math.floor(index / 3) * 0.06,
        ease: EASE_CINEMA,
      }}
      className="h-full [perspective:950px]"
    >
      <motion.article
        ref={cardRef}
        onMouseEnter={() => {
          if (enableHoverEffects) setIsHovered(true);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          enableHoverEffects
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className={`relative flex h-full min-h-[232px] flex-col rounded-2xl border bg-gradient-to-br from-[#0F392D]/60 via-[#09281F]/68 to-[#061C15]/78 p-8 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ease-out lg:p-9 ${
          isHovered
            ? 'border-[#C9A45C]/58 shadow-[0_24px_56px_-20px_rgba(0,0,0,0.68),0_0_26px_-8px_rgba(201,164,92,0.28)]'
            : 'border-[#C9A45C]/18 shadow-[0_18px_44px_-22px_rgba(0,0,0,0.6)]'
        }`}
      >
        {/* Subtle cursor-tracked metallic gold sheen (desktop hover only) */}
        {enableHoverEffects && (
          <motion.div
            aria-hidden="true"
            style={{ background: hoverSpot }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 rounded-2xl"
          />
        )}

        {/* Delicate top inner light catch */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#DFBE74]/45 to-transparent transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-45'
          }`}
        />

        {/* Animated Gold Outline Icon */}
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : isHovered
                ? { y: -2, scale: 1.04 }
                : { y: [0, -2.5, 0], scale: 1 }
          }
          transition={
            isHovered
              ? { duration: 0.22, ease: EASE_CINEMA }
              : {
                  repeat: Infinity,
                  duration: 5.5 + (index % 3) * 0.8,
                  delay: index * 0.35,
                  ease: 'easeInOut',
                }
          }
          className={`relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-[#061F17]/75 transition-colors duration-300 ${
            isHovered
              ? 'border-[#DFBE74]/55 text-[#F0D58C]'
              : 'border-[#C9A45C]/28 text-[#C9A45C]'
          }`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.55} />
        </motion.div>

        {/* Card Copy */}
        <div className="relative z-10 mt-6 flex flex-1 flex-col">
          <h3 className="font-display text-[19px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#F7F8F5] lg:text-[20px]">
            {feature.title}
          </h3>
          <p className="mt-2.5 text-[15px] leading-[1.65] text-[#DCE6E1]/82">
            {feature.description}
          </p>
        </div>
      </motion.article>
    </motion.div>
  );
}

export function WhyChooseSection({ onOpenEstimate }: WhyChooseSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const supportsHover = useSupportsHover();
  const enableHoverEffects = supportsHover && !prefersReducedMotion;

  return (
    <section
      id="why-choose-air-crown"
      aria-labelledby="why-choose-heading"
      className="relative w-full overflow-x-clip bg-[#09251D] py-24 sm:py-28 lg:py-36"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #09251D 0%, #0C3126 32%, #0A2A21 70%, #061C16 100%)',
      }}
    >
      {/* Subtle radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-24 left-1/2 h-[520px] w-[980px] -translate-x-1/2 opacity-35"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.16) 0%, transparent 66%)',
          }}
        />
        <div
          className="absolute top-[52%] left-1/2 h-[640px] w-[1200px] -translate-x-1/2 -translate-y-1/2 opacity-25"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(16,61,48,0.65) 0%, transparent 68%)',
          }}
        />
        <div
          className="absolute -bottom-32 left-1/2 h-[420px] w-[900px] -translate-x-1/2 opacity-25"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.14) 0%, transparent 70%)',
          }}
        />

        {/* Ambient golden particles (compositor-only, paused under reduced motion) */}
        {!prefersReducedMotion &&
          AMBIENT_PARTICLES.map((particle, idx) => (
            <motion.span
              key={idx}
              style={{
                left: particle.left,
                top: particle.top,
                width: particle.size,
                height: particle.size,
              }}
              initial={{ opacity: 0.14, y: 0 }}
              animate={{
                opacity: [0.12, 0.44, 0.12],
                y: [0, -18, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: particle.duration,
                delay: particle.delay,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full bg-[#E6C97D] shadow-[0_0_10px_rgba(230,201,125,0.65)]"
            />
          ))}
      </div>

      {/* Subtle gold seam separating from Services Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/28 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-12">
        {/* Section Header */}
        <div className="mx-auto max-w-[740px] text-center [perspective:950px]">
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
              THE AIR CROWN DIFFERENCE
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A45C]"
            />
          </motion.div>

          <motion.h2
            id="why-choose-heading"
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
            Your Home Deserves the Royal Treatment.
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.78, delay: 0.18, ease: EASE_CINEMA }}
            className="mx-auto mt-5 max-w-[580px] text-[15.5px] leading-[1.7] text-[#DCE6E1]/85 sm:text-[17px]"
          >
            Professional care. Attention to detail. A commitment to your comfort.
          </motion.p>
        </div>

        {/* Equal-Dimension 3x2 / 2x3 / 1x6 Glassmorphism Feature Grid */}
        <div className="mt-16 grid grid-cols-1 items-stretch gap-5 sm:mt-20 sm:grid-cols-2 sm:gap-6 lg:mt-24 lg:grid-cols-3 lg:gap-7">
          {FEATURES.map((feature, index) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              index={index}
              enableHoverEffects={enableHoverEffects}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* Centered Premium Gold Call to Action */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75, delay: 0.16, ease: EASE_CINEMA }}
          className="mt-14 flex justify-center sm:mt-16 lg:mt-20"
        >
          <motion.button
            type="button"
            onClick={onOpenEstimate}
            whileHover={enableHoverEffects ? { y: -2 } : undefined}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_CINEMA }}
            style={{
              background:
                'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
              boxShadow:
                '0 14px 36px -12px rgba(201, 164, 92, 0.52), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
            }}
            className="group relative inline-flex h-[52px] items-center justify-center gap-2 overflow-hidden rounded-full px-9 text-[15px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap shrink-0 cursor-pointer transition-shadow duration-200 hover:shadow-[0_18px_42px_-10px_rgba(201,164,92,0.65),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09251D]"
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
    </section>
  );
}
