import { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { Star } from 'lucide-react';
import { getInitials, type CustomerReview } from '../data/reviews';

interface TestimonialCardProps {
  review: CustomerReview;
  index: number;
  enableHoverEffects: boolean;
  prefersReducedMotion: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function TestimonialCard({
  review,
  index,
  enableHoverEffects,
  prefersReducedMotion,
}: TestimonialCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 26, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 26, mass: 0.6 });
  const hoverSpot = useMotionTemplate`radial-gradient(300px circle at ${glowX}% ${glowY}%, rgba(226, 194, 109, 0.16), transparent 72%)`;

  const initials = getInitials(review.customerName, review.initials);
  const hasConfirmedRating = review.rating !== null;
  const hasConfirmedService = Boolean(review.service && review.service.trim());

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableHoverEffects || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRotateY.set((px - 0.5) * 6.5);
    rawRotateX.set((0.5 - py) * 6.5);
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
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.72,
        delay: prefersReducedMotion ? 0 : (index % 3) * 0.08,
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
        className={`relative flex h-full min-h-[276px] flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br from-[#114032]/78 via-[#0B2E23]/84 to-[#071E17]/90 p-7 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ease-out sm:p-8 ${
          isHovered
            ? 'border-[#E6C97D]/70 shadow-[0_26px_58px_-20px_rgba(0,0,0,0.78),0_0_28px_-6px_rgba(201,164,92,0.34)]'
            : 'border-[#C9A45C]/30 shadow-[0_20px_48px_-22px_rgba(0,0,0,0.7)]'
        }`}
      >
        {/* Subtle cursor-tracked gold glow on desktop hover */}
        {enableHoverEffects && (
          <motion.div
            aria-hidden="true"
            style={{ background: hoverSpot }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 rounded-2xl"
          />
        )}

        {/* Top hairline illumination */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C97D]/65 to-transparent transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-55'
          }`}
        />

        {/* Top Content: Bright Metallic Gold Quotation Mark + Optional Confirmed Rating + Review Copy */}
        <div className="relative z-10 flex flex-col">
          <div className="flex items-start justify-between gap-4">
            <span
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(135deg, #F8E6A4 0%, #D9B35A 52%, #C9A45C 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
              className="select-none font-display text-[56px] font-bold leading-[0.72] drop-shadow-[0_4px_14px_rgba(201,164,92,0.35)]"
            >
              &ldquo;
            </span>

            {hasConfirmedRating && (
              <div
                className="flex items-center gap-1 pt-1"
                aria-label={`Rated ${review.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < (review.rating ?? 0)
                        ? 'fill-[#E2C26D] text-[#E2C26D]'
                        : 'text-[#C9A45C]/30'
                    }`}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
            )}
          </div>

          <p className="mt-4 text-[15.5px] leading-[1.74] tracking-[0.004em] text-[#F1F5F3]/95 sm:text-[16px]">
            {review.reviewText}
          </p>
        </div>

        {/* Bottom Content: Consistently Aligned Profile Initials + Bold White Customer Name */}
        <div className="relative z-10 mt-8 flex items-center gap-3.5 border-t border-[#C9A45C]/22 pt-5">
          <div
            aria-hidden="true"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-[#061F17]/90 font-display text-[13px] font-semibold tracking-[0.08em] text-[#F0D58C] transition-colors duration-300 ${
              isHovered ? 'border-[#E6C97D]/75' : 'border-[#C9A45C]/45'
            }`}
          >
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[16px] font-bold leading-[1.25] tracking-[-0.01em] text-[#FFFFFF]">
              {review.customerName}
            </p>
            {(hasConfirmedService || review.date) && (
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12.5px] text-[#D7E2DD]/85">
                {hasConfirmedService && (
                  <span className="truncate">{review.service}</span>
                )}
                {hasConfirmedService && review.date && (
                  <span aria-hidden="true" className="text-[#C9A45C]/65">
                    ·
                  </span>
                )}
                {review.date && <span className="shrink-0">{review.date}</span>}
              </p>
            )}
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
