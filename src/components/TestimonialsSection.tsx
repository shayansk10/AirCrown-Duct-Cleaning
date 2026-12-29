import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/reviews';
import { TestimonialCard } from './TestimonialCard';

interface TestimonialsSectionProps {
  onOpenEstimate: () => void;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;
const AUTO_ADVANCE_MS = 5000;
const SWIPE_THRESHOLD_PX = 45;

function useVisibleCardCount(): number {
  const [count, setCount] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => {
      if (window.innerWidth >= 1024) setCount(3);
      else if (window.innerWidth >= 640) setCount(2);
      else setCount(1);
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  return count;
}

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

export function TestimonialsSection({
  onOpenEstimate,
}: TestimonialsSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const supportsHover = useSupportsHover();
  const enableHoverEffects = supportsHover && !prefersReducedMotion;
  const visibleCount = useVisibleCardCount();

  const isDevPreview = Boolean(import.meta.env.DEV);

  // In production, publish only customer-approved reviews.
  // In development preview, show all records so drafts can be reviewed before approval.
  const reviews = isDevPreview
    ? CUSTOMER_REVIEWS
    : CUSTOMER_REVIEWS.filter((review) => review.approved);

  const shouldRender = reviews.length > 0;
  const maxIndex = Math.max(0, reviews.length - visibleCount);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const resumeTimerRef = useRef<number | null>(null);

  // Clamp index cleanly whenever viewport breakpoints change
  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const pauseTemporarily = useCallback(() => {
    setIsPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
      resumeTimerRef.current = null;
    }, 8000);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const handlePrev = useCallback(() => {
    if (maxIndex === 0) return;
    pauseTemporarily();
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex, pauseTemporarily]);

  const handleNext = useCallback(() => {
    if (maxIndex === 0) return;
    pauseTemporarily();
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex, pauseTemporarily]);

  const handleDotClick = (idx: number) => {
    pauseTemporarily();
    setCurrentIndex(idx);
  };

  // Automatic horizontal sliding every 5 seconds when multiple reviews exist
  useEffect(() => {
    if (!shouldRender || maxIndex === 0 || isPaused || prefersReducedMotion) {
      return;
    }
    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(interval);
  }, [shouldRender, maxIndex, isPaused, prefersReducedMotion]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    touchStartXRef.current = touch?.clientX ?? null;
    touchStartYRef.current = touch?.clientY ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    const touch = e.changedTouches[0];
    const endX = touch?.clientX ?? null;
    const endY = touch?.clientY ?? null;
    if (
      startX !== null &&
      endX !== null &&
      startY !== null &&
      endY !== null &&
      maxIndex > 0
    ) {
      const deltaX = endX - startX;
      const deltaY = endY - startY;
      // Only slide on clearly horizontal swipes so normal vertical scrolling never misfires
      if (Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
        if (deltaX <= -SWIPE_THRESHOLD_PX) {
          setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
        } else if (deltaX >= SWIPE_THRESHOLD_PX) {
          setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
        }
      }
    }
    pauseTemporarily();
  };

  if (!shouldRender) {
    return null;
  }

  const slideBasisPercent = 100 / visibleCount;
  const translateXPercent = -(currentIndex * slideBasisPercent);
  const pageCount = maxIndex + 1;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative w-full overflow-x-clip bg-[#051913] py-24 sm:py-28 lg:py-36"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #051913 0%, #0A2B21 30%, #0F372B 60%, #072119 100%)',
      }}
    >
      {/* Subtle radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute top-[18%] left-1/2 h-[480px] w-[1040px] -translate-x-1/2 opacity-28"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.16) 0%, transparent 66%)',
          }}
        />
        <div
          className="absolute bottom-[10%] left-1/2 h-[420px] w-[960px] -translate-x-1/2 opacity-22"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(121,224,198,0.12) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Top subtle gold seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/28 to-transparent"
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
              CUSTOMER EXPERIENCES
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A45C]"
            />
          </motion.div>

          <motion.h2
            id="testimonials-heading"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 24, rotateX: 14, transformOrigin: '50% 100%' }
            }
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.82, delay: 0.08, ease: EASE_CINEMA }}
            className="font-display text-[clamp(2.1rem,4.3vw,3.45rem)] font-bold leading-[1.09] tracking-[-0.03em] text-[#F7F8F5] [text-wrap:balance]"
          >
            Trusted Care. Real Experiences.
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.76, delay: 0.18, ease: EASE_CINEMA }}
            className="mx-auto mt-5 max-w-[560px] text-[15.5px] leading-[1.7] text-[#DCE6E1]/88 sm:text-[17px]"
          >
            Discover what our customers have to say about their experience with
            Air Crown.
          </motion.p>
        </div>

        {/* Interactive Carousel */}
        <div
          className="relative mt-14 sm:mt-16 lg:mt-20"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="overflow-hidden py-3">
            <motion.div
              animate={{ x: `${translateXPercent}%` }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.72, ease: EASE_CINEMA }
              }
              className="-mx-3 flex items-stretch"
            >
              {reviews.map((review, index) => (
                <div
                  key={review.id}
                  style={{
                    flex: `0 0 ${slideBasisPercent}%`,
                    maxWidth: `${slideBasisPercent}%`,
                  }}
                  className="min-w-0 px-3"
                >
                  <TestimonialCard
                    review={review}
                    index={index}
                    enableHoverEffects={enableHoverEffects}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Carousel Controls: Prev / Pagination Dots / Next */}
          {pageCount > 1 && (
            <div className="mt-8 flex items-center justify-center gap-6 sm:mt-10">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous review"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/40 bg-[#061F17]/85 text-[#E6C97D] backdrop-blur-md cursor-pointer transition-all duration-200 hover:border-[#E6C97D]/80 hover:bg-[#0B2F24] hover:text-[#F5E2A3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
              </button>

              <div
                className="flex items-center gap-2.5"
                role="tablist"
                aria-label="Review slides"
              >
                {Array.from({ length: pageCount }).map((_, idx) => {
                  const isActive = idx === currentIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show review slide ${idx + 1} of ${pageCount}`}
                      onClick={() => handleDotClick(idx)}
                      className={`relative h-2 rounded-full cursor-pointer transition-all duration-300 before:absolute before:-inset-x-1.5 before:-inset-y-3.5 before:content-[''] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] ${
                        isActive
                          ? 'w-7 bg-gradient-to-r from-[#DFBE74] to-[#C9A45C]'
                          : 'w-2 bg-[#C9A45C]/30 hover:bg-[#C9A45C]/60'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next review"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/40 bg-[#061F17]/85 text-[#E6C97D] backdrop-blur-md cursor-pointer transition-all duration-200 hover:border-[#E6C97D]/80 hover:bg-[#0B2F24] hover:text-[#F5E2A3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
              </button>
            </div>
          )}
        </div>

        {/* Centered Premium Metallic Gold Call to Action */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75, delay: 0.14, ease: EASE_CINEMA }}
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
            className="group relative inline-flex h-[52px] items-center justify-center gap-2 overflow-hidden rounded-full px-9 text-[15px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap shrink-0 cursor-pointer transition-shadow duration-200 hover:shadow-[0_18px_42px_-10px_rgba(201,164,92,0.65),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#072119]"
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
