import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Navbar, type NavItemId } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { Footer } from './components/Footer';
import { BackToTopButton } from './components/BackToTopButton';
import { INDIVIDUAL_SERVICES, type IndividualService } from './config/contact';
import { ROUTE_SEO, applyRouteSeo } from './config/seo';
import { trackPageView } from './lib/analytics';

// Lazy-load non-critical below-the-fold sections and legal pages for smaller initial bundles
const BeforeAfterSection = lazy(() =>
  import('./components/BeforeAfterSection').then((m) => ({
    default: m.BeforeAfterSection,
  }))
);
const TestimonialsSection = lazy(() =>
  import('./components/TestimonialsSection').then((m) => ({
    default: m.TestimonialsSection,
  }))
);
const FaqSection = lazy(() =>
  import('./components/FaqSection').then((m) => ({
    default: m.FaqSection,
  }))
);
const loadContactSection = () =>
  import('./components/ContactSection').then((m) => ({
    default: m.ContactSection,
  }));
const ContactSection = lazy(loadContactSection);

const loadEstimateModal = () =>
  import('./components/EstimateModal').then((m) => ({
    default: m.EstimateModal,
  }));
const EstimateModal = lazy(loadEstimateModal);

const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({
    default: m.PrivacyPolicyPage,
  }))
);
const TermsAndConditionsPage = lazy(() =>
  import('./pages/TermsAndConditionsPage').then((m) => ({
    default: m.TermsAndConditionsPage,
  }))
);

function SectionPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="min-h-[240px] w-full bg-[#072119]"
    />
  );
}

function LegalPagePlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="min-h-[80svh] w-full bg-[#072119]"
    />
  );
}

function isIndividualService(value: string): value is IndividualService {
  return (INDIVIDUAL_SERVICES as readonly string[]).includes(value);
}

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window === 'undefined' ? '/' : normalizePath(window.location.pathname)
  );
  const [activeNav, setActiveNav] = useState<NavItemId>('home');
  const [notice, setNotice] = useState<string | null>(null);
  const [isEstimateOpen, setIsEstimateOpen] = useState(false);
  const [estimatePreselectedService, setEstimatePreselectedService] =
    useState<IndividualService | null>(null);
  const [estimateOpenNonce, setEstimateOpenNonce] = useState(0);
  const estimateTriggerRef = useRef<HTMLElement | null>(null);

  const isPrivacyPage = currentPath === '/privacy-policy';
  const isTermsPage = currentPath === '/terms-and-conditions';
  const isLegalPage = isPrivacyPage || isTermsPage;

  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Preload EstimateModal and ContactSection chunks during idle time for instant CTA response
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => {
        void loadEstimateModal();
        if (!isLegalPage) void loadContactSection();
      }, { timeout: 2000 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => {
      void loadEstimateModal();
      if (!isLegalPage) void loadContactSection();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [isLegalPage]);

  // Keep page-specific SEO metadata, canonical URL, and optional GA4 page views synced
  useEffect(() => {
    const activeRoute = isPrivacyPage
      ? ROUTE_SEO['/privacy-policy']
      : isTermsPage
        ? ROUTE_SEO['/terms-and-conditions']
        : ROUTE_SEO['/'];
    applyRouteSeo(activeRoute);
    trackPageView(activeRoute.path, activeRoute.title);
  }, [isPrivacyPage, isTermsPage]);

  // Support browser back/forward navigation cleanly
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep active navigation highlight synced as user scrolls on the homepage
  useEffect(() => {
    if (isLegalPage) {
      setActiveNav('home');
      return;
    }
    const handleScroll = () => {
      const contactEl = document.getElementById('contact');
      const servicesEl = document.getElementById('services');
      const aboutEl = document.getElementById('about');
      const threshold = window.innerHeight * 0.35;

      if (contactEl && contactEl.getBoundingClientRect().top <= threshold) {
        setActiveNav((prev) => (prev === 'contact' ? prev : 'contact'));
      } else if (servicesEl && servicesEl.getBoundingClientRect().top <= threshold) {
        setActiveNav((prev) => (prev === 'services' ? prev : 'services'));
      } else if (aboutEl && aboutEl.getBoundingClientRect().top <= threshold) {
        setActiveNav((prev) => (prev === 'about' ? prev : 'about'));
      } else {
        setActiveNav((prev) => (prev === 'home' ? prev : 'home'));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLegalPage]);

  const navigateToPath = useCallback((path: string) => {
    const normalized = normalizePath(path);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToSection = useCallback(
    (targetId: string) => {
      setNotice(null);
      if (targetId === 'contact') {
        void loadContactSection();
      }

      const performScroll = (attemptsRemaining = 24) => {
        if (targetId === 'home') {
          setActiveNav('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (targetId === 'about') setActiveNav('about');
        if (targetId === 'services') setActiveNav('services');
        if (targetId === 'contact') setActiveNav('contact');
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (attemptsRemaining > 0) {
          window.requestAnimationFrame(() => performScroll(attemptsRemaining - 1));
        }
      };

      if (currentPath !== '/') {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => performScroll());
        });
      } else {
        performScroll();
      }
    },
    [currentPath]
  );

  const navigateToService = useCallback(
    (serviceTitle: string) => {
      setNotice(null);
      const performServiceScroll = () => {
        setActiveNav('services');
        const servicesSection = document.getElementById('services');
        if (!servicesSection) return;
        const headings = Array.from(servicesSection.querySelectorAll('h3'));
        const matchingHeading = headings.find(
          (h3) => h3.textContent?.trim().toLowerCase() === serviceTitle.toLowerCase()
        );
        const target = matchingHeading?.closest('.grid') ?? servicesSection;
        const targetY = target.getBoundingClientRect().top + window.scrollY - 92;
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      };

      if (currentPath !== '/') {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(performServiceScroll);
        });
      } else {
        performServiceScroll();
      }
    },
    [currentPath]
  );

  const scrollToServices = useCallback(() => {
    navigateToSection('services');
  }, [navigateToSection]);

  const openEstimateModal = useCallback((serviceName?: string) => {
    setNotice(null);
    estimateTriggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (serviceName && isIndividualService(serviceName)) {
      setEstimatePreselectedService(serviceName);
    } else {
      setEstimatePreselectedService(null);
    }
    setEstimateOpenNonce((prev) => prev + 1);
    setIsEstimateOpen(true);
  }, []);

  const handleCloseEstimateModal = useCallback((restoreFocus = true) => {
    setIsEstimateOpen(false);
    const trigger = estimateTriggerRef.current;
    estimateTriggerRef.current = null;
    if (restoreFocus && trigger) {
      window.requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  }, []);

  const scrollToContact = useCallback(() => {
    navigateToSection('contact');
  }, [navigateToSection]);

  const handleSelectNav = useCallback(
    (id: NavItemId) => {
      if (id === 'home') {
        navigateToSection('home');
        return;
      }
      if (id === 'about') {
        navigateToSection('about');
        return;
      }
      if (id === 'services') {
        scrollToServices();
        return;
      }
      if (id === 'contact') {
        scrollToContact();
        return;
      }
    },
    [navigateToSection, scrollToServices, scrollToContact]
  );

  const handleOpenEstimate = useCallback(() => {
    openEstimateModal();
  }, [openEstimateModal]);

  const handleOpenPrivacyPolicy = useCallback(() => {
    navigateToPath('/privacy-policy');
  }, [navigateToPath]);

  const handleOpenTermsAndConditions = useCallback(() => {
    navigateToPath('/terms-and-conditions');
  }, [navigateToPath]);

  const handleGoHome = useCallback(() => {
    navigateToSection('home');
  }, [navigateToSection]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100svh] w-full overflow-x-clip bg-[#021a12] text-[#f7f8f5]">
        <Navbar
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          onOpenEstimate={handleOpenEstimate}
        />

        <main>
          {isPrivacyPage ? (
            <Suspense fallback={<LegalPagePlaceholder />}>
              <PrivacyPolicyPage
                onGoHome={handleGoHome}
                onGoToContact={handleOpenEstimate}
              />
            </Suspense>
          ) : isTermsPage ? (
            <Suspense fallback={<LegalPagePlaceholder />}>
              <TermsAndConditionsPage
                onGoHome={handleGoHome}
                onGoToContact={handleOpenEstimate}
                onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
              />
            </Suspense>
          ) : (
            <>
              <HeroSection
                onOpenEstimate={handleOpenEstimate}
                onExploreServices={scrollToServices}
              />
              <AboutSection onOpenEstimate={handleOpenEstimate} />
              <ServicesSection onOpenEstimate={openEstimateModal} />
              <WhyChooseSection onOpenEstimate={handleOpenEstimate} />
              <HowItWorksSection onOpenEstimate={handleOpenEstimate} />
              <Suspense fallback={<SectionPlaceholder />}>
                <BeforeAfterSection onOpenEstimate={handleOpenEstimate} />
              </Suspense>
              <Suspense fallback={<SectionPlaceholder />}>
                <TestimonialsSection onOpenEstimate={handleOpenEstimate} />
              </Suspense>
              <Suspense fallback={<SectionPlaceholder />}>
                <FaqSection onContact={handleOpenEstimate} />
              </Suspense>
              <Suspense fallback={<SectionPlaceholder />}>
                <ContactSection
                  onOpenEstimate={handleOpenEstimate}
                  onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
                  onOpenTermsAndConditions={handleOpenTermsAndConditions}
                />
              </Suspense>
            </>
          )}
          <Footer
            onOpenEstimate={handleOpenEstimate}
            onNavigate={navigateToPath}
            onNavigateToSection={navigateToSection}
            onNavigateToService={navigateToService}
          />
        </main>

        <Suspense fallback={null}>
          <EstimateModal
            isOpen={isEstimateOpen}
            preselectedService={estimatePreselectedService}
            openNonce={estimateOpenNonce}
            onClose={handleCloseEstimateModal}
            onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
            onOpenTermsAndConditions={handleOpenTermsAndConditions}
          />
        </Suspense>

        <BackToTopButton />

        <AnimatePresence>
          {notice && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-full border border-[#e5c364]/35 bg-[#032117]/92 px-5 py-2.5 text-[13px] text-[#f2f5f2] shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-lg sm:bottom-8"
            >
              <span className="truncate">{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#d9e2dd]/70 transition-colors hover:text-[#f3dc8a] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
