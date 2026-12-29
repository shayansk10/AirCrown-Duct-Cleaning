import { useCallback, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from 'lucide-react';

interface BeforeAfterSectionProps {
  onOpenEstimate: () => void;
}

const BEFORE_IMAGE_800 = '/assets/optimized/duct-before-800.webp';
const BEFORE_IMAGE_1400 = '/assets/optimized/duct-before-1400.webp';
const AFTER_IMAGE_800 = '/assets/optimized/duct-after-800.webp';
const AFTER_IMAGE_1400 = '/assets/optimized/duct-after-1400.webp';

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function BeforeAfterSection({
  onOpenEstimate,
}: BeforeAfterSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const node = containerRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPercent(next));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    isDraggingRef.current = true;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const stopDragging = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setPosition((prev) => clampPercent(prev - step));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setPosition((prev) => clampPercent(prev + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      setPosition((prev) => clampPercent(prev - 10));
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      setPosition((prev) => clampPercent(prev + 10));
    }
  };

  const roundedPos = Math.round(position);

  return (
    <section
      id="before-after"
      aria-labelledby="before-after-heading"
      className="relative w-full overflow-x-clip bg-[#072119] py-24 sm:py-28 lg:py-36"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #072119 0%, #0C3126 36%, #103D30 62%, #08231B 88%, #051913 100%)',
      }}
    >
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute top-[48%] left-1/2 h-[540px] w-[1120px] -translate-x-1/2 -translate-y-1/2 opacity-30"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.18) 0%, transparent 66%)',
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
              SEE THE DIFFERENCE
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A45C]"
            />
          </motion.div>

          <motion.h2
            id="before-after-heading"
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
            The Difference Is Clear.
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.76, delay: 0.18, ease: EASE_CINEMA }}
            className="mx-auto mt-5 max-w-[580px] text-[15.5px] leading-[1.7] text-[#DCE6E1]/85 sm:text-[17px]"
          >
            Discover the difference professional air duct cleaning can make. Drag
            the slider to explore the transformation.
          </motion.p>
        </div>

        {/* Centered Interactive Comparison Slider (max-width: 1000px, exact 16:9, stationary images) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.82, delay: 0.12, ease: EASE_CINEMA }}
          className="mx-auto mt-14 w-full max-w-[1000px] sm:mt-16 lg:mt-20"
        >
          {/* Outer relative frame keeps the circular gold handle unclipped at 0% and 100% */}
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            style={{ aspectRatio: '16 / 9', touchAction: 'none' }}
            className="relative w-full select-none cursor-ew-resize"
          >
            {/* Clipped 16:9 image viewport with 20px rounded corners and thin metallic gold border */}
            <div className="relative h-full w-full overflow-hidden rounded-[20px] border border-[#C9A45C]/45 bg-[#061D16] shadow-[0_32px_72px_-24px_rgba(1,12,8,0.86),0_0_40px_-16px_rgba(201,164,92,0.22)]">
              {/* AFTER image (full base layer — stationary, identical geometry) */}
              <img
                src={AFTER_IMAGE_1400}
                srcSet={`${AFTER_IMAGE_800} 800w, ${AFTER_IMAGE_1400} 1400w`}
                sizes="(max-width: 1024px) 100vw, 1000px"
                alt="Illustrative cleaned residential air duct interior after professional air duct cleaning"
                loading="lazy"
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 block h-full w-full select-none object-cover object-center"
              />

              {/* BEFORE image (stacked identically on top, clipped via CSS clip-path only) */}
              <div
                aria-hidden="true"
                style={{
                  clipPath: `inset(0 ${100 - position}% 0 0)`,
                  WebkitClipPath: `inset(0 ${100 - position}% 0 0)`,
                }}
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <img
                  src={BEFORE_IMAGE_1400}
                  srcSet={`${BEFORE_IMAGE_800} 800w, ${BEFORE_IMAGE_1400} 1400w`}
                  sizes="(max-width: 1024px) 100vw, 1000px"
                  alt="Illustrative dusty residential air duct interior before air duct cleaning"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 block h-full w-full select-none object-cover object-center"
                />
              </div>

              {/* Subtle corner vignettes for crisp label legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#02120C]/45 to-transparent"
              />

              {/* BEFORE Label (Upper Left) */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-3.5 top-3.5 z-10 rounded-md border border-white/18 bg-[#041811]/74 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F7F8F5] backdrop-blur-sm transition-opacity duration-200 sm:left-5 sm:top-5 sm:px-3 sm:py-1.5 sm:text-[11px] ${
                  position < 12 ? 'opacity-0' : 'opacity-100'
                }`}
              >
                BEFORE
              </span>

              {/* AFTER Label (Upper Right) */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-3.5 top-3.5 z-10 rounded-md border border-[#C9A45C]/45 bg-[#041811]/74 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F0D58C] backdrop-blur-sm transition-opacity duration-200 sm:right-5 sm:top-5 sm:px-3 sm:py-1.5 sm:text-[11px] ${
                  position > 88 ? 'opacity-0' : 'opacity-100'
                }`}
              >
                AFTER
              </span>

              {/* Draggable Vertical Metallic Gold Divider Line */}
              <div
                aria-hidden="true"
                style={{ left: `${position}%` }}
                className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#DFBE74] via-[#FBF0CC] to-[#C9A45C] shadow-[0_0_16px_rgba(230,201,125,0.72)]"
              />
            </div>

            {/* Accessible Circular Metallic Gold Slider Handle (unclipped even at 0% and 100%) */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Compare before and after air duct cleaning"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={roundedPos}
              aria-valuetext={`${roundedPos}% before, ${100 - roundedPos}% after`}
              onKeyDown={handleKeyDown}
              style={{ left: `${position}%`, touchAction: 'none' }}
              className="group absolute top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-ew-resize focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E2A3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#072119]"
            >
              {/* Subtle golden ambient halo */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(230,201,125,0.42)_0%,transparent_72%)] transition-opacity duration-200 ${
                  isDragging
                    ? 'opacity-100'
                    : prefersReducedMotion
                      ? 'opacity-55'
                      : 'opacity-70 group-hover:opacity-100'
                }`}
              />

              {/* Physical Metallic Gold Knob */}
              <span
                style={{
                  background:
                    'linear-gradient(135deg, #F4DF99 0%, #C9A45C 52%, #A67F2F 100%)',
                  boxShadow:
                    '0 8px 26px rgba(0, 0, 0, 0.55), 0 0 20px rgba(201, 164, 92, 0.45), inset 0 1px 1px rgba(255, 250, 226, 0.75)',
                }}
                className={`relative flex h-11 w-11 items-center justify-center rounded-full border border-[#FBF0CC]/65 text-[#062018] transition-transform duration-150 sm:h-12 sm:w-12 ${
                  isDragging ? 'scale-105' : 'group-hover:scale-105'
                }`}
              >
                <ChevronLeft className="h-4 w-4 -mr-0.5" strokeWidth={2.4} />
                <ChevronRight className="h-4 w-4 -ml-0.5" strokeWidth={2.4} />
              </span>
            </div>
          </div>

          {/* Subtle Helper Instruction & Transparency Caption */}
          <div className="mt-5 flex flex-col items-center gap-2 text-center sm:mt-6">
            <div className="flex items-center gap-2 text-[12px] font-medium tracking-[0.08em] text-[#C9A45C]/90">
              <MoveHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Drag to compare</span>
            </div>
            <p className="text-[12.5px] leading-[1.5] text-[#C8D5CF]/72">
              Illustrative demonstration of air duct cleaning.
            </p>
          </div>
        </motion.div>

        {/* Bottom Call to Action */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.76, delay: 0.14, ease: EASE_CINEMA }}
          className="mt-16 flex flex-col items-center text-center sm:mt-20 lg:mt-24"
        >
          <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.16] tracking-[-0.025em] text-[#F7F8F5] [text-wrap:balance]">
            Ready for a Cleaner Home?
          </h3>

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
            className="group relative mt-7 inline-flex h-[52px] items-center justify-center gap-2 overflow-hidden rounded-full px-9 text-[15px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap shrink-0 cursor-pointer transition-shadow duration-200 hover:shadow-[0_18px_42px_-10px_rgba(201,164,92,0.65),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08231B]"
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
