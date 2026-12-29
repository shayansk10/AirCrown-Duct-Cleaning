import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

const SHOW_AFTER_SCROLL_PX = 520;
const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function BackToTopButton() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > SHOW_AFTER_SCROLL_PX);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={handleClick}
          aria-label="Back to top"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.9 }}
          transition={{ duration: 0.28, ease: EASE_CINEMA }}
          whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.05 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
          style={{
            background:
              'linear-gradient(135deg, #F0D992 0%, #C9A45C 55%, #A98131 100%)',
            boxShadow:
              '0 12px 30px -8px rgba(0, 0, 0, 0.72), 0 0 18px -6px rgba(201, 164, 92, 0.45), inset 0 1px 0 rgba(255, 249, 224, 0.7)',
          }}
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F6E4A8]/55 text-[#061D16] cursor-pointer transition-shadow duration-200 hover:shadow-[0_16px_34px_-8px_rgba(0,0,0,0.8),0_0_24px_-4px_rgba(201,164,92,0.62)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E2A3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061D16] sm:bottom-[max(1.75rem,env(safe-area-inset-bottom))] sm:right-[max(1.75rem,env(safe-area-inset-right))] sm:h-12 sm:w-12"
        >
          <ArrowUp className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
