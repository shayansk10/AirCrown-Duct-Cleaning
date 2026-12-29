import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useDataSaver, useIsMobileViewport } from '../lib/network';

interface HeroSectionProps {
  onOpenEstimate: () => void;
  onExploreServices: () => void;
}

const VIDEO_DESKTOP_SRC = '/assets/optimized/hero-desktop.mp4';
const VIDEO_MOBILE_SRC = '/assets/optimized/hero-mobile.mp4';
const POSTER_DESKTOP_SRC = '/assets/optimized/hero-poster-1280.webp';
const POSTER_MOBILE_SRC = '/assets/optimized/hero-poster-768.webp';

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function HeroSection({
  onOpenEstimate,
  onExploreServices,
}: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const conserveData = useDataSaver();
  const isMobileViewport = useIsMobileViewport(768);
  const shouldPlayVideo = !prefersReducedMotion && !conserveData;
  const activeVideoSrc = isMobileViewport ? VIDEO_MOBILE_SRC : VIDEO_DESKTOP_SRC;
  const activePosterSrc = isMobileViewport ? POSTER_MOBILE_SRC : POSTER_DESKTOP_SRC;
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [loopFade, setLoopFade] = useState(0);
  const [scrollPulseCount, setScrollPulseCount] = useState(0);

  // Seamless cinema fade-dissolve at video loop boundaries
  useEffect(() => {
    if (!shouldPlayVideo || videoFailed) return;
    const video = videoRef.current;
    if (!video) return;

    const FADE_WINDOW = 0.85;

    const handleTimeUpdate = () => {
      const duration = video.duration;
      if (!duration || !Number.isFinite(duration)) return;

      const t = video.currentTime;
      const remaining = duration - t;

      if (remaining <= FADE_WINDOW) {
        const progress = Math.max(0, Math.min(1, 1 - remaining / FADE_WINDOW));
        setLoopFade(progress * progress * 0.82);
      } else if (t <= FADE_WINDOW) {
        const progress = Math.max(0, Math.min(1, 1 - t / FADE_WINDOW));
        setLoopFade(progress * progress * 0.65);
      } else {
        setLoopFade(0);
      }
    };

    const handleEnded = () => {
      setLoopFade(0.82);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback remains cleanly visible if autoplay is blocked
      });
    }

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [shouldPlayVideo, videoFailed, activeVideoSrc]);

  const handleScrollIndicatorClick = () => {
    setScrollPulseCount((prev) => prev + 1);
    onExploreServices();
  };

  return (
    <section
      id="home"
      aria-label="Air Crown Duct Cleaning Hero"
      className="relative isolate flex min-h-screen min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#021a12]"
    >
      {/* Background Media Layer */}
      <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden bg-[#021a12]">
        {/* Static high-resolution WebP image fallback & reduced-motion/data-saver background */}
        <img
          src={activePosterSrc}
          srcSet={`${POSTER_MOBILE_SRC} 768w, ${POSTER_DESKTOP_SRC} 1280w`}
          sizes="100vw"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="sync"
          className="h-full w-full object-cover object-center"
          referrerPolicy="no-referrer"
        />

        {/* Full-screen ambient background video (skipped under reduced motion or data-saver) */}
        {shouldPlayVideo && !videoFailed && (
          <video
            key={activeVideoSrc}
            ref={videoRef}
            src={activeVideoSrc}
            poster={activePosterSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            tabIndex={-1}
            onCanPlay={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-out ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Smooth forest-dark loop restart dissolve veil */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#021a12] transition-opacity duration-200 ease-linear"
          style={{ opacity: loopFade }}
        />
      </div>

      {/* Measured Readability Gradient Overlays */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {/* Horizontal scrim keeping text legible on the left while preserving video clarity on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#021810]/88 via-[#032016]/56 to-[#021810]/16 sm:from-[#021810]/84 sm:via-[#032016]/48 sm:to-transparent" />
        {/* Vertical top framing scrim for floating navbar */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#021810]/62 via-[#021810]/24 to-transparent" />
        {/* Vertical bottom vignette grounding scroll indicator */}
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#021810]/74 via-[#021810]/28 to-transparent" />
      </div>

      {/* Top spacer matching fixed header height */}
      <div className="h-[76px] shrink-0 lg:h-[86px]" aria-hidden="true" />

      {/* Main Left-Aligned Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
        <div className="hero-perspective max-w-[680px]">
          {/* Small Uppercase Label */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: EASE_CINEMA }}
            className="mb-6 flex items-center gap-3.5 sm:mb-7"
          >
            <span
              aria-hidden="true"
              className="h-[1px] w-9 bg-gradient-to-r from-[#f3dc8a] to-[#d4a83d]/60"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#efd582] sm:text-[12px]">
              PREMIUM DUCT CLEANING SERVICES
            </span>
          </motion.div>

          {/* Staggered Cinematic Headline with Subtle 3D Perspective */}
          <h1 className="font-display text-[clamp(2.25rem,6.1vw,5.4rem)] font-bold leading-[1.04] tracking-[-0.032em] [text-wrap:balance]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 44, rotateX: 28, transformOrigin: '50% 100%' }
                }
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.92, delay: 0.28, ease: EASE_CINEMA }}
                className="block text-[#f7f8f5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.28)]"
              >
                Cleaner Ducts.
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2">
              <motion.span
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 48, rotateX: 28, transformOrigin: '50% 100%' }
                }
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.96, delay: 0.44, ease: EASE_CINEMA }}
                className="block text-champagne-gold drop-shadow-[0_6px_28px_rgba(0,0,0,0.24)]"
              >
                Fresher Homes.
              </motion.span>
            </span>
          </h1>

          {/* Supporting Copy */}
          <motion.p
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 24, rotateX: 12, transformOrigin: '50% 100%' }
            }
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.85, delay: 0.62, ease: EASE_CINEMA }}
            className="mt-6 max-w-[510px] text-[16px] font-normal leading-[1.68] tracking-[0.008em] text-[#e8efe9]/90 sm:mt-7 sm:text-[18px]"
          >
            Professional residential air duct cleaning, dryer vent cleaning,
            HVAC services, and chimney cleaning for your home.
          </motion.p>

          {/* Primary & Secondary Action Buttons */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.82, delay: 0.78, ease: EASE_CINEMA }}
            className="mt-9 flex flex-col items-stretch gap-3.5 sm:mt-11 sm:flex-row sm:items-center sm:gap-4"
          >
            <motion.button
              type="button"
              onClick={onOpenEstimate}
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={{ duration: 0.2, ease: EASE_CINEMA }}
              className="btn-champagne group relative inline-flex h-[54px] items-center justify-center overflow-hidden rounded-full px-8 text-[15px] font-semibold tracking-[0.015em] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f3dc8a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#021a12]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/38 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              <span className="relative z-10">Get a FREE Estimate</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={onExploreServices}
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={{ duration: 0.2, ease: EASE_CINEMA }}
              className="group inline-flex h-[54px] items-center justify-center gap-2.5 rounded-full border border-[#e5c364]/45 bg-[#032419]/42 px-8 text-[15px] font-medium tracking-[0.015em] text-[#f7f8f5] backdrop-blur-md whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 hover:border-[#f3dc8a]/80 hover:bg-[#053425]/62 hover:text-[#f9efc6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f3dc8a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#021a12]"
            >
              <span>Explore Our Services</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 text-[#f3dc8a] transition-transform duration-200 group-hover:translate-x-1"
              />
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Animated Scroll Indicator */}
      <motion.div
        key={scrollPulseCount}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 1.0, ease: EASE_CINEMA }}
        className="relative z-10 flex w-full justify-center pb-6 sm:pb-8"
      >
        <button
          type="button"
          onClick={handleScrollIndicatorClick}
          aria-label="Scroll to explore services"
          className="group flex flex-col items-center gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c364] rounded-md px-3 py-1"
        >
          <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#e5ede8]/70 transition-colors duration-200 group-hover:text-[#f3dc8a]">
            Scroll
          </span>
          <span
            aria-hidden="true"
            className="relative h-10 w-[1px] overflow-hidden bg-white/18"
          >
            {prefersReducedMotion ? (
              <span className="block h-full w-full bg-gradient-to-b from-[#f3dc8a] to-transparent" />
            ) : (
              <motion.span
                initial={{ y: '-100%' }}
                animate={{ y: '100%' }}
                transition={{
                  repeat: Infinity,
                  repeatDelay: 0.35,
                  duration: 1.85,
                  ease: [0.45, 0, 0.25, 1],
                }}
                className="block h-full w-full bg-gradient-to-b from-transparent via-[#f3dc8a] to-transparent"
              />
            )}
          </span>
        </button>
      </motion.div>
    </section>
  );
}
