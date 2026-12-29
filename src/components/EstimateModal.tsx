import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import emailjs from '@emailjs/browser';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Fan,
  Flame,
  Gauge,
  Loader2,
  Mail,
  MapPin,
  Phone,
  User,
  Wind,
  X,
} from 'lucide-react';
import { INDIVIDUAL_SERVICES, type IndividualService } from '../config/contact';
import {
  DatePickerField,
  TimePickerField,
  isPastDate,
} from './DateTimePickers';

interface EstimateModalProps {
  isOpen: boolean;
  preselectedService: IndividualService | null;
  openNonce: number;
  onClose: (restoreFocus?: boolean) => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsAndConditions?: () => void;
}

type StepNumber = 1 | 2 | 3;

interface FormErrors {
  services?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  zipCode?: string;
  preferredDate?: string;
  preferredTime?: string;
}

const SERVICE_CARDS: {
  id: IndividualService;
  label: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'Air Duct Cleaning', label: 'Air Duct Cleaning', Icon: Wind },
  { id: 'Dryer Vent Cleaning', label: 'Dryer Vent Cleaning', Icon: Fan },
  { id: 'HVAC Services', label: 'HVAC Services', Icon: Gauge },
  { id: 'Chimney Cleaning', label: 'Chimney Cleaning', Icon: Flame },
];

const STEPS: { number: StepNumber; label: string }[] = [
  { number: 1, label: 'Service' },
  { number: 2, label: 'Details' },
  { number: 3, label: 'Schedule' },
];

const LOGO_SRC = '/assets/optimized/logo-144.webp';
const LOGO_SRC_SET = '/assets/optimized/logo-144.webp 1x, /assets/optimized/logo-256.webp 2x';
const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function formatUSPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function getPhoneDigits(formatted: string): string {
  const digits = formatted.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1);
  return digits;
}

function sanitizeZip(raw: string): string {
  const cleaned = raw.replace(/[^\d-]/g, '');
  const parts = cleaned.split('-');
  if (parts.length === 1) return parts[0].slice(0, 9).replace(/^(\d{5})(\d+)$/, '$1-$2');
  return `${parts[0].slice(0, 5)}-${parts[1].slice(0, 4)}`;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidUSZip(value: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(value.trim());
}

export function EstimateModal({
  isOpen,
  preselectedService,
  openNonce,
  onClose,
  onOpenPrivacyPolicy,
  onOpenTermsAndConditions,
}: EstimateModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const submittingRef = useRef(false);

  const [step, setStep] = useState<StepNumber>(1);
  const [selectedServices, setSelectedServices] = useState<IndividualService[]>([]);
  const [userModifiedServices, setUserModifiedServices] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const resetForm = useCallback((initialService: IndividualService | null) => {
    setStep(1);
    setSelectedServices(
      initialService && INDIVIDUAL_SERVICES.includes(initialService)
        ? [initialService]
        : []
    );
    setUserModifiedServices(false);
    setFullName('');
    setEmail('');
    setPhone('');
    setZipCode('');
    setPreferredDate('');
    setPreferredTime('');
    setAdditionalInfo('');
    setErrors({});
    setSubmitError(null);
    setIsSubmitted(false);
    setShowDiscardConfirm(false);
  }, []);

  // Re-initialize cleanly whenever the modal is opened
  useEffect(() => {
    if (!isOpen) return;
    resetForm(preselectedService);
  }, [isOpen, openNonce, preselectedService, resetForm]);

  // Scroll modal body back to top on step change or success
  useEffect(() => {
    if (!isOpen) return;
    bodyRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [step, isSubmitted, isOpen]);

  // Determine whether closing should prompt before discarding user progress
  const hasUnsavedProgress =
    !isSubmitted &&
    (userModifiedServices ||
      fullName.trim().length > 0 ||
      email.trim().length > 0 ||
      phone.trim().length > 0 ||
      zipCode.trim().length > 0 ||
      preferredDate.length > 0 ||
      preferredTime.length > 0 ||
      additionalInfo.trim().length > 0);

  const requestClose = useCallback(() => {
    if (isSubmitting || submittingRef.current) return;
    if (hasUnsavedProgress && !showDiscardConfirm) {
      setShowDiscardConfirm(true);
      return;
    }
    setShowDiscardConfirm(false);
    onClose(true);
  }, [hasUnsavedProgress, isSubmitting, onClose, showDiscardConfirm]);

  const confirmDiscardAndClose = useCallback(() => {
    setShowDiscardConfirm(false);
    resetForm(null);
    onClose(true);
  }, [onClose, resetForm]);

  // Lock background scroll while open (iOS Safari, Android Chrome, Instagram in-app browser)
  useEffect(() => {
    if (!isOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isOpen]);

  // Keyboard Escape handler & focus trap inside dialog
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showDiscardConfirm) {
          setShowDiscardConfirm(false);
        } else {
          requestClose();
        }
        return;
      }

      if (e.key !== 'Tab' || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !dialogRef.current.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !dialogRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, requestClose, showDiscardConfirm]);

  const toggleService = (item: IndividualService) => {
    setUserModifiedServices(true);
    setSelectedServices((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
    if (errors.services) setErrors((prev) => ({ ...prev, services: undefined }));
  };

  const validateStep1 = (): boolean => {
    if (selectedServices.length === 0) {
      setErrors({ services: 'Please select at least one service to continue.' });
      return false;
    }
    setErrors((prev) => ({ ...prev, services: undefined }));
    return true;
  };

  const validateStep2 = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const phoneDigits = getPhoneDigits(phone);
    if (!phoneDigits) {
      nextErrors.phone = 'Please enter your phone number.';
    } else if (phoneDigits.length !== 10) {
      nextErrors.phone = 'Please enter a valid 10-digit US phone number.';
    }
    if (!zipCode.trim()) {
      nextErrors.zipCode = 'Please enter your ZIP code.';
    } else if (!isValidUSZip(zipCode)) {
      nextErrors.zipCode = 'Please enter a valid US ZIP code (e.g., 12345).';
    }
    setErrors((prev) => ({
      ...prev,
      fullName: nextErrors.fullName,
      email: nextErrors.email,
      phone: nextErrors.phone,
      zipCode: nextErrors.zipCode,
    }));
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!preferredDate) {
      nextErrors.preferredDate = 'Please select your preferred date.';
    } else if (isPastDate(preferredDate)) {
      nextErrors.preferredDate = 'Please choose today or a future date.';
    }
    if (!preferredTime) {
      nextErrors.preferredTime = 'Please select your preferred time.';
    }
    setErrors((prev) => ({
      ...prev,
      preferredDate: nextErrors.preferredDate,
      preferredTime: nextErrors.preferredTime,
    }));
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = () => {
    setSubmitError(null);
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
  };

  // Gently nudge focused inputs into view on mobile keyboards
  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    window.setTimeout(() => {
      target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 240);
  };

  const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (isSubmitting || submittingRef.current) return;

    setSubmitError(null);
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    if (!validateStep3()) {
      return;
    }

    const serviceId = (import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined)?.trim();
    const templateId = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined)?.trim();
    const publicKey = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined)?.trim();

    if (!serviceId || !templateId || !publicKey) {
      setSubmitError(
        'Online estimate submissions are not yet configured. Please follow us on Instagram @aircrown_duct_cleaning or try again once EmailJS environment variables are set.'
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    // Exact template parameters passed to the Contact Template (which triggers the dashboard-linked Auto-Reply Template)
    const templateParams = {
      name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      zip_code: zipCode.trim(),
      service: selectedServices.join(', '),
      date: preferredDate,
      time: preferredTime,
      message: additionalInfo.trim() || 'Not provided',
    };

    try {
      // Single EmailJS request; EmailJS sends the admin notification and connected customer auto-reply automatically
      await emailjs.send(serviceId, templateId, templateParams, {
        publicKey,
      });

      setIsSubmitted(true);
      setShowDiscardConfirm(false);
    } catch {
      setSubmitError(
        'We could not send your request right now. Your entered information has been preserved — please try again shortly.'
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleLegalClick = (e: React.MouseEvent, callback?: () => void) => {
    if (!callback) return;
    e.preventDefault();
    setShowDiscardConfirm(false);
    onClose(false);
    callback();
  };

  if (typeof document === 'undefined') return null;

  const inputBaseClass =
    'h-12 w-full rounded-xl border bg-[#051B14]/88 pl-11 pr-4 text-[16px] sm:text-[14.5px] text-[#F7F8F5] placeholder:text-[#B5C6BF]/50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/45';

  const progressPct = step === 1 ? 0 : step === 2 ? 50 : 100;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-5"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
            onClick={requestClose}
            className="absolute inset-0 bg-[#02120C]/80 backdrop-blur-sm"
          />

          {/* Modal Shell */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="estimate-modal-title"
            aria-describedby="estimate-modal-subtitle"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 36, scale: 0.985 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.985 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.34,
              ease: EASE_CINEMA,
            }}
            className="relative z-10 flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-b-0 border-[#C9A45C]/36 bg-gradient-to-br from-[#0B3025] via-[#08271E] to-[#051812] text-[#F7F8F5] shadow-[0_-20px_64px_-16px_rgba(0,0,0,0.85),0_0_52px_-20px_rgba(201,164,92,0.26)] backdrop-blur-xl sm:max-h-[90dvh] sm:max-w-[660px] sm:rounded-3xl sm:border-b sm:shadow-[0_34px_96px_-24px_rgba(0,0,0,0.88),0_0_56px_-20px_rgba(201,164,92,0.24)]"
          >
            {/* Subtle top gold light catch & ambient glow */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C97D]/75 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-[220px] w-[420px] -translate-x-1/2 opacity-25"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(201,164,92,0.28) 0%, transparent 70%)',
              }}
            />

            {/* Mobile pull handle */}
            <div
              aria-hidden="true"
              className="relative flex shrink-0 justify-center pt-2.5 sm:hidden"
            >
              <span className="h-1 w-10 rounded-full bg-[#C9A45C]/40" />
            </div>

            {/* Header */}
            <div className="relative shrink-0 border-b border-[#C9A45C]/18 px-5 pb-4 pt-3 sm:px-8 sm:pb-5 sm:pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full ring-1 ring-[#C9A45C]/55 shadow-[0_0_22px_rgba(201,164,92,0.25)] sm:h-12 sm:w-12">
                    <img
                      src={LOGO_SRC}
                      srcSet={LOGO_SRC_SET}
                      width={48}
                      height={48}
                      alt="Air Crown Duct Cleaning"
                      decoding="async"
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="estimate-modal-title"
                      className="font-display text-[19px] font-bold leading-[1.15] tracking-[-0.02em] text-[#FFFFFF] sm:text-[22px]"
                    >
                      Get Your FREE Estimate
                    </h2>
                    <p
                      id="estimate-modal-subtitle"
                      className="mt-0.5 text-[12.5px] text-[#C9A45C] sm:text-[13.5px]"
                    >
                      Cleaner home. Just a few steps away.
                    </p>
                  </div>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={requestClose}
                  aria-label="Close estimate request popup"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/34 bg-[#051B14]/85 text-[#E6C97D] cursor-pointer transition-colors duration-200 hover:border-[#F3DC8A] hover:bg-[#0D3327] hover:text-[#F8E7A8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.85} />
                </button>
              </div>

              {/* 3-Step Progress Indicator */}
              {!isSubmitted && (
                <nav
                  aria-label="Estimate request steps"
                  className="mt-4 sm:mt-5"
                >
                  <div className="relative flex items-center justify-between">
                    {/* Track line */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-4 top-[14px] h-[2px] bg-[#C9A45C]/20 sm:inset-x-5"
                    />
                    {/* Active gold fill line */}
                    <div
                      aria-hidden="true"
                      className="absolute left-4 right-4 top-[14px] h-[2px] sm:left-5 sm:right-5"
                    >
                      <div
                        className="h-full bg-gradient-to-r from-[#DFBE74] to-[#C9A45C] transition-all duration-300 ease-out"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    {STEPS.map((s) => {
                      const isActive = step === s.number;
                      const isCompleted = step > s.number;
                      return (
                        <div
                          key={s.number}
                          className="relative z-10 flex flex-col items-center gap-1.5"
                        >
                          <span
                            aria-current={isActive ? 'step' : undefined}
                            className={`flex h-7 w-7 items-center justify-center rounded-full border text-[12px] font-semibold transition-all duration-300 ${
                              isCompleted
                                ? 'border-[#DFBE74] bg-gradient-to-br from-[#DFBE74] to-[#C9A45C] text-[#072119]'
                                : isActive
                                  ? 'border-[#E6C97D] bg-[#0B3025] text-[#F5E2A3] shadow-[0_0_16px_rgba(201,164,92,0.4)]'
                                  : 'border-[#C9A45C]/30 bg-[#051B14] text-[#9FB5AC]'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                            ) : (
                              s.number
                            )}
                          </span>
                          <span
                            className={`text-[11px] font-medium tracking-[0.04em] transition-colors ${
                              isActive
                                ? 'text-[#F3DC8A]'
                                : isCompleted
                                  ? 'text-[#DFBE74]/90'
                                  : 'text-[#9FB5AC]/80'
                            }`}
                          >
                            {s.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </nav>
              )}
            </div>

            {/* Scrollable Body */}
            <div
              ref={bodyRef}
              className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6"
            >
              <AnimatePresence mode="wait">
                {isSubmitted ? (
                  <motion.div
                    key="success"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.35, ease: EASE_CINEMA }}
                    className="py-8 text-center sm:py-10"
                  >
                    <motion.div
                      initial={
                        prefersReducedMotion ? { opacity: 0 } : { scale: 0.72, opacity: 0 }
                      }
                      animate={
                        prefersReducedMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0.01 : 0.5,
                        delay: prefersReducedMotion ? 0 : 0.08,
                        ease: EASE_CINEMA,
                      }}
                      className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#E6C97D]/65 bg-gradient-to-br from-[#C9A45C]/22 to-[#051B14] shadow-[0_0_40px_-6px_rgba(201,164,92,0.5)]"
                    >
                      <Check
                        className="h-10 w-10 text-[#F3DC8A]"
                        strokeWidth={2.4}
                      />
                    </motion.div>

                    <h3 className="mt-6 font-display text-[26px] font-bold tracking-[-0.025em] text-[#FFFFFF] sm:text-[28px]">
                      You&apos;re All Set!
                    </h3>
                    <p className="mx-auto mt-3.5 max-w-[44ch] text-[15px] leading-[1.72] text-[#DCE6E1]/90 sm:text-[15.5px]">
                      Thank you for choosing Air Crown. Your estimate request has
                      been received. Our team will contact you shortly to discuss
                      your service and confirm availability.
                    </p>
                  </motion.div>
                ) : step === 1 ? (
                  <motion.div
                    key="step-1"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: EASE_CINEMA }}
                  >
                    <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[#FFFFFF] sm:text-[22px]">
                      What can we help you with?
                    </h3>
                    <p className="mt-1.5 text-[13.5px] text-[#C8D6D0]/82 sm:text-[14px]">
                      Select one or more services to include in your free estimate.
                    </p>

                    <div
                      role="group"
                      aria-label="Select one or more services"
                      className="mt-5 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-3.5"
                    >
                      {SERVICE_CARDS.map(({ id, label, Icon }) => {
                        const selected = selectedServices.includes(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleService(id)}
                            className={`group relative flex min-h-[108px] flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] sm:min-h-[124px] sm:p-5 ${
                              selected
                                ? 'border-[#E6C97D] bg-gradient-to-br from-[#C9A45C]/18 via-[#0B3025]/92 to-[#051B14]/95 shadow-[0_0_26px_-8px_rgba(201,164,92,0.52)]'
                                : 'border-[#C9A45C]/26 bg-[#051B14]/72 hover:border-[#C9A45C]/58 hover:bg-[#09291F]/80'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span
                                aria-hidden="true"
                                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                                  selected
                                    ? 'border-[#E6C97D]/70 bg-[#C9A45C]/16 text-[#F5E2A3]'
                                    : 'border-[#C9A45C]/28 bg-[#072119]/90 text-[#C9A45C] group-hover:text-[#E6C97D]'
                                }`}
                              >
                                <Icon className="h-5 w-5" strokeWidth={1.65} />
                              </span>
                              <span
                                aria-hidden="true"
                                className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                                  selected
                                    ? 'border-[#DFBE74] bg-gradient-to-br from-[#DFBE74] to-[#C9A45C] text-[#072119]'
                                    : 'border-[#C9A45C]/35 bg-transparent'
                                }`}
                              >
                                {selected && <Check className="h-3.5 w-3.5" strokeWidth={2.8} />}
                              </span>
                            </div>
                            <span
                              className={`mt-3.5 font-display text-[14.5px] font-semibold leading-[1.25] sm:text-[15.5px] ${
                                selected ? 'text-[#FFFFFF]' : 'text-[#E6EEEA]'
                              }`}
                            >
                              {label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {errors.services && (
                      <p role="alert" className="mt-3.5 text-[13px] text-[#F2B888]">
                        {errors.services}
                      </p>
                    )}
                  </motion.div>
                ) : step === 2 ? (
                  <motion.div
                    key="step-2"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: EASE_CINEMA }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[#FFFFFF] sm:text-[22px]">
                        Tell us about yourself
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[#C8D6D0]/82 sm:text-[14px]">
                        We&apos;ll use these details to prepare your estimate and contact you.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="est-full-name"
                        className="mb-1.5 block text-[13px] font-semibold text-[#FFFFFF]"
                      >
                        Full Name <span className="text-[#C9A45C]">*</span>
                      </label>
                      <div className="relative">
                        <User
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]"
                          strokeWidth={1.7}
                        />
                        <input
                          id="est-full-name"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onFocus={handleInputFocus}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }}
                          placeholder="Enter your full name"
                          aria-invalid={Boolean(errors.fullName)}
                          aria-describedby={errors.fullName ? 'est-err-name' : undefined}
                          className={`${inputBaseClass} ${
                            errors.fullName
                              ? 'border-[#E6A270]/80'
                              : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                          }`}
                        />
                      </div>
                      {errors.fullName && (
                        <p id="est-err-name" role="alert" className="mt-1 text-[12.5px] text-[#F2B888]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="est-email"
                        className="mb-1.5 block text-[13px] font-semibold text-[#FFFFFF]"
                      >
                        Email Address <span className="text-[#C9A45C]">*</span>
                      </label>
                      <div className="relative">
                        <Mail
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]"
                          strokeWidth={1.7}
                        />
                        <input
                          id="est-email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          value={email}
                          onFocus={handleInputFocus}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          placeholder="you@example.com"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'est-err-email' : undefined}
                          className={`${inputBaseClass} ${
                            errors.email
                              ? 'border-[#E6A270]/80'
                              : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                          }`}
                        />
                      </div>
                      {errors.email && (
                        <p id="est-err-email" role="alert" className="mt-1 text-[12.5px] text-[#F2B888]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="est-phone"
                          className="mb-1.5 block text-[13px] font-semibold text-[#FFFFFF]"
                        >
                          Phone Number <span className="text-[#C9A45C]">*</span>
                        </label>
                        <div className="relative">
                          <Phone
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]"
                            strokeWidth={1.7}
                          />
                          <input
                            id="est-phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            value={phone}
                            onFocus={handleInputFocus}
                            onChange={(e) => {
                              setPhone(formatUSPhone(e.target.value));
                              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                            }}
                            placeholder="(555) 234-5678"
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={errors.phone ? 'est-err-phone' : undefined}
                            className={`${inputBaseClass} tabular-nums ${
                              errors.phone
                                ? 'border-[#E6A270]/80'
                                : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                            }`}
                          />
                        </div>
                        {errors.phone && (
                          <p id="est-err-phone" role="alert" className="mt-1 text-[12.5px] text-[#F2B888]">
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="est-zip"
                          className="mb-1.5 block text-[13px] font-semibold text-[#FFFFFF]"
                        >
                          ZIP Code <span className="text-[#C9A45C]">*</span>
                        </label>
                        <div className="relative">
                          <MapPin
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]"
                            strokeWidth={1.7}
                          />
                          <input
                            id="est-zip"
                            type="text"
                            inputMode="numeric"
                            autoComplete="postal-code"
                            value={zipCode}
                            onFocus={handleInputFocus}
                            onChange={(e) => {
                              setZipCode(sanitizeZip(e.target.value));
                              if (errors.zipCode) setErrors((prev) => ({ ...prev, zipCode: undefined }));
                            }}
                            placeholder="12345"
                            aria-invalid={Boolean(errors.zipCode)}
                            aria-describedby={errors.zipCode ? 'est-err-zip' : undefined}
                            className={`${inputBaseClass} tabular-nums ${
                              errors.zipCode
                                ? 'border-[#E6A270]/80'
                                : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                            }`}
                          />
                        </div>
                        {errors.zipCode && (
                          <p id="est-err-zip" role="alert" className="mt-1 text-[12.5px] text-[#F2B888]">
                            {errors.zipCode}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    id="estimate-booking-form"
                    key="step-3"
                    noValidate
                    onSubmit={handleSubmit}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: EASE_CINEMA }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[#FFFFFF] sm:text-[22px]">
                        When works best for you?
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[#C8D6D0]/82 sm:text-[14px]">
                        Preferred appointments are subject to availability and confirmation.
                      </p>
                    </div>

                    {/* Compact Selected Services Summary */}
                    <div className="rounded-xl border border-[#C9A45C]/26 bg-[#051B14]/70 px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                          Selected Services
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-[12px] font-medium text-[#E6C97D] underline decoration-[#C9A45C]/45 underline-offset-4 cursor-pointer hover:text-[#F5E2A3]"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[#F2F5F3]">
                        {selectedServices.join(', ')}
                      </p>
                    </div>

                    {/* Preferred Date & Time */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="est-date"
                          className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#FFFFFF]"
                        >
                          <CalendarDays
                            aria-hidden="true"
                            className="h-3.5 w-3.5 text-[#C9A45C]"
                          />
                          <span>
                            Preferred Date <span className="text-[#C9A45C]">*</span>
                          </span>
                        </label>
                        <DatePickerField
                          id="est-date"
                          value={preferredDate}
                          popoverPlacement="up"
                          onChange={(val) => {
                            setPreferredDate(val);
                            if (errors.preferredDate) {
                              setErrors((prev) => ({ ...prev, preferredDate: undefined }));
                            }
                          }}
                          hasError={Boolean(errors.preferredDate)}
                          describedBy={errors.preferredDate ? 'est-err-date' : undefined}
                        />
                        {errors.preferredDate && (
                          <p id="est-err-date" role="alert" className="mt-1 text-[12.5px] text-[#F2B888]">
                            {errors.preferredDate}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="est-time"
                          className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 text-[13px] font-semibold text-[#FFFFFF]"
                        >
                          <span>
                            Preferred Time <span className="text-[#C9A45C]">*</span>
                          </span>
                          <span className="text-[11px] font-normal text-[#B5C6BF]/75">
                            Local time
                          </span>
                        </label>
                        <TimePickerField
                          id="est-time"
                          value={preferredTime}
                          onChange={(val) => {
                            setPreferredTime(val);
                            if (errors.preferredTime) {
                              setErrors((prev) => ({ ...prev, preferredTime: undefined }));
                            }
                          }}
                          hasError={Boolean(errors.preferredTime)}
                          describedBy={errors.preferredTime ? 'est-err-time' : undefined}
                        />
                        {errors.preferredTime && (
                          <p id="est-err-time" role="alert" className="mt-1 text-[12.5px] text-[#F2B888]">
                            {errors.preferredTime}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div>
                      <label
                        htmlFor="est-info"
                        className="mb-1.5 block text-[13px] font-semibold text-[#FFFFFF]"
                      >
                        Additional Information{' '}
                        <span className="font-normal text-[#B5C6BF]/65">(optional)</span>
                      </label>
                      <textarea
                        id="est-info"
                        rows={3}
                        value={additionalInfo}
                        onFocus={handleInputFocus}
                        onChange={(e) => setAdditionalInfo(e.target.value)}
                        placeholder="Share any details about your home or service request"
                        className="w-full resize-none rounded-xl border border-[#C9A45C]/28 bg-[#051B14]/88 px-4 py-3 text-[16px] sm:text-[14.5px] leading-[1.55] text-[#F7F8F5] placeholder:text-[#B5C6BF]/50 transition-all duration-200 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75 focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/45"
                      />
                    </div>

                    {/* Error banner */}
                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[#E6A270]/45 bg-[#2A1C12]/75 px-4 py-3 text-[13px] leading-[1.55] text-[#F5C79D]"
                      >
                        {submitError}
                      </div>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Inline Discard Confirmation Overlay */}
              <AnimatePresence>
                {showDiscardConfirm && (
                  <motion.div
                    role="alertdialog"
                    aria-modal="true"
                    aria-labelledby="discard-confirm-title"
                    aria-describedby="discard-confirm-desc"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
                    className="absolute inset-0 z-20 flex items-center justify-center bg-[#041711]/92 p-5 backdrop-blur-md"
                  >
                    <div className="w-full max-w-[380px] rounded-2xl border border-[#C9A45C]/40 bg-[#08241C] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                      <h4
                        id="discard-confirm-title"
                        className="font-display text-[18px] font-semibold text-[#FFFFFF]"
                      >
                        Discard your estimate request?
                      </h4>
                      <p
                        id="discard-confirm-desc"
                        className="mt-2 text-[13.5px] leading-[1.6] text-[#C8D6D0]/86"
                      >
                        Your entered information will be lost if you close this popup.
                      </p>
                      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                        <button
                          type="button"
                          onClick={() => setShowDiscardConfirm(false)}
                          className="h-11 rounded-full border border-[#C9A45C]/50 bg-transparent px-5 text-[13.5px] font-medium text-[#E6C97D] cursor-pointer transition-colors hover:border-[#F3DC8A] hover:bg-[#C9A45C]/10"
                        >
                          Keep Editing
                        </button>
                        <button
                          type="button"
                          onClick={confirmDiscardAndClose}
                          className="h-11 rounded-full border border-[#E6A270]/45 bg-[#3A2216] px-5 text-[13.5px] font-semibold text-[#F8D0AE] cursor-pointer transition-colors hover:bg-[#4B2B1B]"
                        >
                          Discard &amp; Close
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Sticky Bottom Action Footer */}
            <div className="relative shrink-0 border-t border-[#C9A45C]/18 bg-[#051812]/94 px-5 pt-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-5">
              {isSubmitted ? (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm(null);
                      onClose(true);
                    }}
                    style={{
                      background:
                        'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
                      boxShadow:
                        '0 12px 28px -12px rgba(201, 164, 92, 0.55), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
                    }}
                    className="inline-flex h-[48px] w-full items-center justify-center rounded-full px-10 text-[14.5px] font-semibold text-[#072119] cursor-pointer transition-shadow hover:shadow-[0_16px_34px_-10px_rgba(201,164,92,0.68)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] sm:w-auto"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    {step > 1 && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleBack}
                        className="inline-flex h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#C9A45C]/45 bg-transparent px-5 text-[14px] font-medium text-[#DFBE74] cursor-pointer transition-colors hover:border-[#F3DC8A] hover:bg-[#C9A45C]/10 hover:text-[#F5E2A3] disabled:opacity-50"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                    )}

                    {step < 3 ? (
                      <button
                        type="button"
                        onClick={handleContinue}
                        style={{
                          background:
                            'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
                          boxShadow:
                            '0 12px 28px -12px rgba(201, 164, 92, 0.52), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
                        }}
                        className="group relative inline-flex h-[48px] flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-[14.5px] font-semibold text-[#072119] cursor-pointer transition-shadow hover:shadow-[0_16px_36px_-10px_rgba(201,164,92,0.66)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                        />
                        <span className="relative z-10">Continue</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => void handleSubmit()}
                        style={{
                          background:
                            'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
                          boxShadow:
                            '0 12px 28px -12px rgba(201, 164, 92, 0.55), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
                        }}
                        className={`group relative inline-flex h-[48px] flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-[14.5px] font-semibold text-[#072119] whitespace-nowrap transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] ${
                          isSubmitting
                            ? 'opacity-80 cursor-wait'
                            : 'cursor-pointer hover:shadow-[0_16px_36px_-10px_rgba(201,164,92,0.68)]'
                        }`}
                      >
                        {!isSubmitting && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                          />
                        )}
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Sending Request...</span>
                          </>
                        ) : (
                          <>
                            <span className="relative z-10">Request My FREE Estimate</span>
                            <ArrowUpRight
                              aria-hidden="true"
                              className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {step === 3 && (
                    <div className="mt-3 text-center">
                      <p className="text-[12px] font-medium tracking-[0.02em] text-[#DFBE74]/92">
                        Free Estimate &bull; No Payment Required
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#B5C6BF]/76">
                        By submitting, you acknowledge our{' '}
                        <a
                          href="/privacy-policy"
                          onClick={(e) => handleLegalClick(e, onOpenPrivacyPolicy)}
                          className="font-medium text-[#E6C97D] underline decoration-[#C9A45C]/45 underline-offset-4 hover:text-[#F5E2A3]"
                        >
                          Privacy Policy
                        </a>{' '}
                        and{' '}
                        <a
                          href="/terms-and-conditions"
                          onClick={(e) => handleLegalClick(e, onOpenTermsAndConditions)}
                          className="font-medium text-[#E6C97D] underline decoration-[#C9A45C]/45 underline-offset-4 hover:text-[#F5E2A3]"
                        >
                          Terms &amp; Conditions
                        </a>
                        .
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
