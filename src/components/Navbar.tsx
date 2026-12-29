import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

export type NavItemId = 'home' | 'about' | 'services' | 'contact';

interface NavbarProps {
  activeNav: NavItemId;
  onSelectNav: (id: NavItemId) => void;
  onOpenEstimate: () => void;
}

const NAV_ITEMS: { id: NavItemId; label: string; href: string }[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

const LOGO_SRC = '/assets/optimized/logo-144.webp';
const LOGO_SRC_SET = '/assets/optimized/logo-144.webp 1x, /assets/optimized/logo-256.webp 2x';

export function Navbar({ activeNav, onSelectNav, onOpenEstimate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent, id: NavItemId) => {
    e.preventDefault();
    onSelectNav(id);
    setMobileMenuOpen(false);
  };

  const easeCinema = [0.16, 1, 0.3, 1] as const;

  return (
    <>
      <motion.header
        initial={prefersReducedMotion ? false : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: easeCinema }}
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          isScrolled ? 'bg-[#021a12]/80 backdrop-blur-lg border-b border-[#e5c364]/20' : 'nav-glass'
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:gap-8 sm:px-8 lg:h-[86px] lg:px-14">
          {/* Zone 1: Official Air Crown Logo */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, 'home')}
            className="group flex items-center gap-3.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c364] focus-visible:ring-offset-2 focus-visible:ring-offset-[#021a12] rounded-full pr-2"
            aria-label="Air Crown Duct Cleaning Home"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.08, ease: easeCinema }}
              className="relative h-12 w-12 overflow-hidden rounded-full ring-1 ring-[#e5c364]/50 shadow-[0_0_24px_rgba(212,168,61,0.22)] transition-transform duration-300 group-hover:scale-[1.04] lg:h-[54px] lg:w-[54px]"
            >
              <img
                src={LOGO_SRC}
                srcSet={LOGO_SRC_SET}
                width={54}
                height={54}
                alt="Air Crown Duct Cleaning Emblem"
                decoding="async"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            <span className="font-display text-[17px] font-semibold tracking-[0.04em] text-[#f7f8f5] transition-colors duration-200 group-hover:text-[#f3dc8a] lg:text-[18px]">
              Air Crown
            </span>
          </a>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 lg:gap-10"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeNav === item.id;
              return (
                <motion.a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.14 + idx * 0.06,
                    ease: easeCinema,
                  }}
                  className={`group relative py-2 text-[14px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c364] focus-visible:ring-offset-4 focus-visible:ring-offset-[#021a12] rounded-sm ${
                    isActive
                      ? 'text-[#f3dc8a]'
                      : 'text-[#e8eee9]/85 hover:text-[#f7f8f5]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-line"
                      transition={{ duration: 0.35, ease: easeCinema }}
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-[#f3dc8a] via-[#d4a83d] to-[#f3dc8a]"
                    />
                  )}
                  {!isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[1px] origin-left scale-x-0 bg-[#e5c364]/70 transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  )}
                </motion.a>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA / Mobile Toggle */}
          <div className="flex items-center shrink-0">
            <motion.button
              type="button"
              onClick={onOpenEstimate}
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: easeCinema }}
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              className="hidden md:inline-flex btn-champagne group relative items-center justify-center overflow-hidden rounded-full px-6 py-2.5 text-[13.5px] font-semibold tracking-[0.015em] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f3dc8a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#021a12]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              <span className="relative z-10">Get a FREE Estimate</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full border border-[#e5c364]/30 bg-[#032419]/65 text-[#f7f8f5] backdrop-blur-md transition-colors hover:border-[#e5c364]/60 hover:text-[#f3dc8a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c364]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Glassmorphic Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 md:hidden flex h-screen h-[100dvh] flex-col justify-between overflow-y-auto overscroll-contain bg-[#021a12]/94 pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between h-[56px]">
              <a
                href="#home"
                onClick={(e) => handleLinkClick(e, 'home')}
                aria-label="Air Crown Duct Cleaning Home"
                className="flex items-center gap-3 whitespace-nowrap shrink-0"
              >
                <div className="h-11 w-11 overflow-hidden rounded-full ring-1 ring-[#e5c364]/50">
                  <img
                    src={LOGO_SRC}
                    srcSet={LOGO_SRC_SET}
                    width={44}
                    height={44}
                    alt="Air Crown Duct Cleaning Emblem"
                    decoding="async"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="font-display text-[17px] font-semibold tracking-[0.04em] text-[#f7f8f5]">
                  Air Crown
                </span>
              </a>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e5c364]/35 bg-[#042c1f]/70 text-[#f7f8f5] transition-colors hover:text-[#f3dc8a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c364]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-2 my-auto py-8" aria-label="Mobile Primary">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeNav === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.38, delay: 0.06 + idx * 0.06, ease: easeCinema }}
                    className={`flex items-center justify-between border-b border-white/[0.08] py-5 font-display text-[28px] font-semibold tracking-[-0.02em] transition-colors ${
                      isActive ? 'text-[#f3dc8a]' : 'text-[#f7f8f5] hover:text-[#f3dc8a]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-px w-8 bg-gradient-to-r from-[#f3dc8a] to-transparent"
                      />
                    )}
                  </motion.a>
                );
              })}
            </nav>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.24, ease: easeCinema }}
              className="pb-4"
            >
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEstimate();
                }}
                className="btn-champagne w-full rounded-full px-6 py-4 text-[15px] font-semibold tracking-[0.015em] cursor-pointer transition-transform active:scale-[0.985]"
              >
                Get a FREE Estimate
              </button>
              <p className="mt-4 break-all text-center text-[13px] text-[#d9e2dd]/75">
                info.aircrownductcleaning@gmail.com
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
