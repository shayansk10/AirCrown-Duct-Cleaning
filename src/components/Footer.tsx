import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { CONTACT_CONFIG, INDIVIDUAL_SERVICES } from '../config/contact';
import { CUSTOMER_REVIEWS } from '../data/reviews';
import { LEGAL_ROUTES } from '../config/legal';

interface FooterProps {
  onOpenEstimate: () => void;
  onNavigate?: (path: string) => void;
  onNavigateToSection?: (targetId: string) => void;
  onNavigateToService?: (serviceTitle: string) => void;
}

const LOGO_SRC = '/assets/optimized/logo-144.webp';
const LOGO_SRC_SET = '/assets/optimized/logo-144.webp 1x, /assets/optimized/logo-256.webp 2x';
const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

interface QuickLinkItem {
  label: string;
  targetId: string;
}

export function Footer({
  onOpenEstimate,
  onNavigate,
  onNavigateToSection,
  onNavigateToService,
}: FooterProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const currentYear = new Date().getFullYear();

  const isDevPreview = Boolean(import.meta.env.DEV);
  const reviewsPublished =
    isDevPreview || CUSTOMER_REVIEWS.some((review) => review.approved);

  // Include only sections currently published and present in the DOM
  const quickLinks: QuickLinkItem[] = [
    { label: 'Home', targetId: 'home' },
    { label: 'About Us', targetId: 'about' },
    { label: 'Our Services', targetId: 'services' },
    { label: 'How It Works', targetId: 'how-it-works' },
    { label: 'Before & After', targetId: 'before-after' },
    ...(reviewsPublished
      ? [{ label: 'Customer Reviews', targetId: 'testimonials' }]
      : []),
    { label: 'FAQs', targetId: 'faq' },
    { label: 'Contact Us', targetId: 'contact' },
  ];

  const publishedLegalRoutes = LEGAL_ROUTES.filter((route) => route.published);

  const scrollToSection = (targetId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(targetId);
      return;
    }
    if (targetId === 'home') {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      return;
    }
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const scrollToService = (serviceTitle: string) => {
    if (onNavigateToService) {
      onNavigateToService(serviceTitle);
      return;
    }
    const servicesSection = document.getElementById('services');
    if (!servicesSection) return;

    const headings = Array.from(servicesSection.querySelectorAll('h3'));
    const matchingHeading = headings.find(
      (h3) => h3.textContent?.trim().toLowerCase() === serviceTitle.toLowerCase()
    );
    const target = matchingHeading?.closest('.grid') ?? servicesSection;

    const topOffset = 92;
    const targetY =
      target.getBoundingClientRect().top + window.scrollY - topOffset;

    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const linkClasses =
    'group relative inline-flex py-2 sm:py-1 text-[14.5px] font-normal text-[#D4E0DA]/86 transition-colors duration-200 hover:text-[#F3DC8A] focus:outline-none focus-visible:text-[#F3DC8A] cursor-pointer';

  const underlineClasses =
    'pointer-events-none absolute inset-x-0 bottom-0 h-[1px] origin-left scale-x-0 bg-gradient-to-r from-[#DFBE74] to-[#C9A45C] transition-transform duration-300 ease-out group-hover:scale-x-100';

  return (
    <footer
      aria-label="Air Crown Duct Cleaning Footer"
      className="relative w-full overflow-x-clip bg-[#061D16] text-[#F7F8F5]"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #07221A 0%, #061D16 28%, #041610 100%)',
      }}
    >
      {/* Thin metallic gold top border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9A45C]/55 to-transparent"
      />

      {/* Subtle ambient golden lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-24 left-1/2 h-[320px] w-[960px] -translate-x-1/2 opacity-22"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.18) 0%, transparent 70%)',
          }}
        />
      </div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.78, ease: EASE_CINEMA }}
        className="relative z-10 mx-auto max-w-[1280px] px-6 pb-[max(5rem,calc(env(safe-area-inset-bottom)+4.25rem))] pt-16 sm:px-10 sm:pb-[max(3rem,env(safe-area-inset-bottom))] sm:pt-20 lg:px-12 lg:pt-24"
      >
        {/* Main 4-Column Desktop / 2-Column Tablet / Stacked Mobile Grid */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-14 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* Column 1 — Brand Identity */}
          <div className="flex flex-col items-center text-center sm:items-start sm:text-left lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              aria-label="Air Crown Duct Cleaning — Back to top"
              className="group inline-flex flex-col items-center gap-4 sm:flex-row sm:items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] rounded-xl pr-2"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full ring-1 ring-[#C9A45C]/55 shadow-[0_0_26px_rgba(201,164,92,0.22)] transition-transform duration-300 group-hover:scale-[1.03] sm:h-[70px] sm:w-[70px]">
                <img
                  src={LOGO_SRC}
                  srcSet={LOGO_SRC_SET}
                  width={70}
                  height={70}
                  alt="Air Crown Duct Cleaning Logo"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-display text-[20px] font-bold tracking-[0.02em] text-[#FFFFFF] transition-colors group-hover:text-[#F3DC8A]">
                  Air Crown
                </span>
                <span className="mt-0.5 text-[12px] font-medium tracking-[0.08em] text-[#C9A45C]">
                  Cleaner Ducts. Fresher Homes.
                </span>
              </div>
            </a>

            <p className="mt-6 max-w-[34ch] text-[14.5px] leading-[1.72] text-[#CFDCD6]/82">
              Air Crown provides professional air duct cleaning, dryer vent
              cleaning, HVAC services, and chimney cleaning to help homeowners
              maintain cleaner and more comfortable living spaces.
            </p>

            {/* Official Instagram Icon & Link */}
            <a
              href={CONTACT_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Air Crown Duct Cleaning on Instagram"
              className="group mt-6 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/38 bg-[#09281E]/80 text-[#E6C97D] transition-all duration-200 hover:border-[#E6C97D]/80 hover:bg-[#0D3428] hover:text-[#F8E7A8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
            >
              <Instagram className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </a>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="text-center sm:text-left lg:col-span-2 lg:pl-2">
            <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Quick Links
            </h2>
            <ul className="mt-5 space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.targetId}>
                  <a
                    href={`#${link.targetId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.targetId);
                    }}
                    className={linkClasses}
                  >
                    <span>{link.label}</span>
                    <span aria-hidden="true" className={underlineClasses} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Our Services */}
          <div className="text-center sm:text-left lg:col-span-3 lg:pl-4">
            <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Our Services
            </h2>
            <ul className="mt-5 space-y-2.5">
              {INDIVIDUAL_SERVICES.map((serviceTitle) => (
                <li key={serviceTitle}>
                  <button
                    type="button"
                    onClick={() => scrollToService(serviceTitle)}
                    className={linkClasses}
                  >
                    <span>{serviceTitle}</span>
                    <span aria-hidden="true" className={underlineClasses} />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Stay Connected */}
          <div className="flex flex-col items-center text-center sm:items-start sm:text-left lg:col-span-3">
            <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Stay Connected
            </h2>

            <a
              href={CONTACT_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-5 inline-flex items-center gap-3 rounded-xl border border-[#C9A45C]/25 bg-[#09271E]/65 px-4 py-3 text-left transition-all duration-200 hover:border-[#E6C97D]/60 hover:bg-[#0D3327]/75 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
            >
              <Instagram
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-[#E6C97D]"
                strokeWidth={1.7}
              />
              <span className="min-w-0">
                <span className="block truncate text-[13.5px] font-medium text-[#FFFFFF] group-hover:text-[#F3DC8A] transition-colors">
                  {CONTACT_CONFIG.instagramHandle}
                </span>
                <span className="block text-[11.5px] text-[#B9CCC4]/75">
                  Instagram
                </span>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="ml-1 h-3.5 w-3.5 shrink-0 text-[#C9A45C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>

            <div className="mt-7">
              <p className="font-display text-[16px] font-semibold text-[#FFFFFF]">
                Ready for a Cleaner Home?
              </p>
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
                    '0 12px 30px -12px rgba(201, 164, 92, 0.5), inset 0 1px 0 rgba(255, 246, 214, 0.55)',
                }}
                className="group relative mt-4 inline-flex h-[46px] items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-[14px] font-semibold tracking-[0.015em] text-[#061D16] whitespace-nowrap shrink-0 cursor-pointer transition-shadow duration-200 hover:shadow-[0_16px_36px_-10px_rgba(201,164,92,0.62),inset_0_1px_0_rgba(255,248,224,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061D16]"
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
            </div>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#C9A45C]/18 pt-8 text-center sm:mt-16 sm:flex-row sm:text-left">
          <p className="text-[13px] text-[#B9CCC4]/78">
            &copy; {currentYear} Air Crown Duct Cleaning. All rights reserved.
          </p>

          {publishedLegalRoutes.length > 0 && (
            <nav
              aria-label="Legal"
              className="flex flex-wrap items-center justify-center gap-6"
            >
              {publishedLegalRoutes.map((route) => (
                <a
                  key={route.path}
                  href={route.path}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate(route.path);
                    }
                  }}
                  className={linkClasses}
                >
                  <span>{route.label}</span>
                  <span aria-hidden="true" className={underlineClasses} />
                </a>
              ))}
            </nav>
          )}
        </div>

        {/* Developer Credit */}
        <div className="mt-6 flex items-center justify-center border-t border-[#C9A45C]/12 pt-5 text-center">
          <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[12.5px] tracking-[0.02em] text-[#B9CCC4]/75">
            <span>Designed &amp; Developed by</span>
            <a
              href="https://www.instagram.com/solve_xsolutions/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Solvex Solutions on Instagram (opens in a new tab)"
              className="group inline-flex items-center gap-1.5 font-medium text-[#C9A45C] transition-colors duration-300 ease-out hover:text-[#F3DC8A] focus:outline-none focus-visible:text-[#F3DC8A] focus-visible:underline focus-visible:underline-offset-4"
            >
              <span className="relative">
                Solvex Solutions
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1px] origin-left scale-x-0 bg-gradient-to-r from-[#C9A45C] via-[#F3DC8A] to-[#C9A45C] transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
              </span>
              <Instagram
                aria-hidden="true"
                className="h-[13.5px] w-[13.5px] shrink-0 text-[#C9A45C] transition-all duration-300 ease-out group-hover:scale-110 group-hover:text-[#F3DC8A]"
                strokeWidth={1.8}
              />
            </a>
          </p>
        </div>
      </motion.div>
    </footer>
  );
}
