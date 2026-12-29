import { useEffect, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  CONTACT_CONFIG,
  INDIVIDUAL_SERVICES,
  SERVICE_OPTIONS,
  type IndividualService,
  type ServiceOption,
} from '../config/contact';
import {
  DatePickerField,
  TimePickerField,
  isPastDate,
} from './DateTimePickers';

interface ContactSectionProps {
  preselectedService: ServiceOption | null;
  preselectNonce: number;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsAndConditions?: () => void;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  zipCode?: string;
  service?: string;
  multipleServices?: string;
  preferredDate?: string;
  preferredTime?: string;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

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

export function ContactSection({
  preselectedService,
  preselectNonce,
  onOpenPrivacyPolicy,
  onOpenTermsAndConditions,
}: ContactSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [service, setService] = useState<ServiceOption | ''>('');
  const [selectedServices, setSelectedServices] = useState<IndividualService[]>([]);
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const submittingRef = useRef(false);

  // Automatically preselect a service when triggered from a specific service card CTA
  useEffect(() => {
    if (!preselectedService || preselectNonce === 0) return;
    setService(preselectedService);
    if (preselectedService !== 'Multiple Services') {
      setSelectedServices([]);
    }
    setIsSubmitted(false);
    setSubmitError(null);
    setErrors((prev) => ({ ...prev, service: undefined, multipleServices: undefined }));
  }, [preselectedService, preselectNonce]);

  const toggleMultipleService = (item: IndividualService) => {
    setSelectedServices((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
    setErrors((prev) => ({ ...prev, multipleServices: undefined }));
  };

  const validate = (): FormErrors => {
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
    if (!service) {
      nextErrors.service = 'Please select a service.';
    } else if (service === 'Multiple Services' && selectedServices.length === 0) {
      nextErrors.multipleServices = 'Please select at least one service.';
    }
    if (!preferredDate) {
      nextErrors.preferredDate = 'Please select your preferred date.';
    } else if (isPastDate(preferredDate)) {
      nextErrors.preferredDate = 'Please choose today or a future date.';
    }
    if (!preferredTime) {
      nextErrors.preferredTime = 'Please select your preferred time.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || submittingRef.current) return;

    setSubmitError(null);
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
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
      service:
        service === 'Multiple Services'
          ? selectedServices.join(', ')
          : service,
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
      setFullName('');
      setEmail('');
      setPhone('');
      setZipCode('');
      setService('');
      setSelectedServices([]);
      setPreferredDate('');
      setPreferredTime('');
      setAdditionalInfo('');
      setErrors({});
    } catch {
      setSubmitError(
        'We could not send your request right now. Your entered information has been preserved — please try again shortly.'
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const hasOptionalContact = Boolean(
    CONTACT_CONFIG.businessPhone ||
      CONTACT_CONFIG.businessEmail ||
      CONTACT_CONFIG.businessAddress
  );

  const inputBaseClass =
    'h-12 w-full rounded-xl border bg-[#051B14]/82 px-4 text-[16px] sm:text-[14.5px] text-[#F7F8F5] placeholder:text-[#B5C6BF]/55 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/45';

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative w-full scroll-mt-16 overflow-x-clip bg-[#103D30] py-24 sm:py-28 lg:scroll-mt-20 lg:py-36"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #061C16 0%, #0B3025 14%, #103D30 52%, #0D3529 84%, #08231B 100%)',
      }}
    >
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-20 right-[12%] h-[520px] w-[620px] opacity-28"
          style={{
            background:
              'radial-gradient(circle at center, rgba(201,164,92,0.18) 0%, transparent 66%)',
          }}
        />
        <div
          className="absolute bottom-[8%] -left-32 h-[480px] w-[520px] opacity-22"
          style={{
            background:
              'radial-gradient(circle at center, rgba(121,224,198,0.13) 0%, transparent 68%)',
          }}
        />
      </div>

      {/* Top subtle gold divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/30 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Left Column: Heading, Supporting Copy & Contact / Instagram Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.68, ease: EASE_CINEMA }}
              className="mb-5 flex items-center gap-3.5"
            >
              <span
                aria-hidden="true"
                className="h-[1px] w-8 bg-gradient-to-r from-[#C9A45C] to-[#C9A45C]/40"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C] sm:text-[12px]">
                LET&apos;S GET STARTED
              </span>
            </motion.div>

            <motion.h2
              id="contact-heading"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 24, rotateX: 14, transformOrigin: '50% 100%' }
              }
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.82, delay: 0.08, ease: EASE_CINEMA }}
              className="font-display text-[clamp(2.1rem,4vw,3.35rem)] font-bold leading-[1.09] tracking-[-0.03em] text-[#F7F8F5] [text-wrap:balance]"
            >
              Your Cleaner Home Starts Here.
            </motion.h2>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.76, delay: 0.16, ease: EASE_CINEMA }}
              className="mt-5 max-w-[44ch] text-[15.5px] leading-[1.72] text-[#DCE6E1]/88 sm:text-[17px]"
            >
              Request your FREE air duct cleaning estimate&mdash;or a quote for
              dryer vent, HVAC, or chimney services&mdash;and take the first step
              toward a cleaner, more comfortable home.
            </motion.p>

            {/* Elegant Contact Information & Social Media Panel */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.76, delay: 0.24, ease: EASE_CINEMA }}
              className="mt-10 rounded-2xl border border-[#C9A45C]/26 bg-gradient-to-br from-[#0F392D]/64 via-[#09281F]/72 to-[#061C15]/82 p-6 backdrop-blur-md shadow-[0_20px_50px_-24px_rgba(0,0,0,0.68)] sm:p-7"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                Connect With Air Crown
              </p>

              {/* Official Instagram Link */}
              <div className="mt-5 flex items-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C9A45C]/40 bg-[#061F17]/90 text-[#E6C97D]"
                >
                  <Instagram className="h-5 w-5" strokeWidth={1.65} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[15px] font-semibold text-[#FFFFFF]">
                    {CONTACT_CONFIG.instagramHandle}
                  </p>
                  <a
                    href={CONTACT_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-1 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#E6C97D] transition-colors hover:text-[#F5E2A3] focus:outline-none focus-visible:underline"
                  >
                    <span>Follow Us on Instagram</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </div>
              </div>

              {/* Optional Configurable Business Details (only rendered when set in src/config/contact.ts) */}
              {hasOptionalContact && (
                <div className="mt-6 space-y-4 border-t border-[#C9A45C]/18 pt-6">
                  {CONTACT_CONFIG.businessPhone && (
                    <div className="flex items-center gap-3.5">
                      <Phone
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-[#C9A45C]"
                        strokeWidth={1.65}
                      />
                      <a
                        href={`tel:${CONTACT_CONFIG.businessPhone.replace(/[^\d+]/g, '')}`}
                        className="text-[14.5px] text-[#E6EEEA] transition-colors hover:text-[#F3DC8A]"
                      >
                        {CONTACT_CONFIG.businessPhone}
                      </a>
                    </div>
                  )}
                  {CONTACT_CONFIG.businessEmail && (
                    <div className="flex items-center gap-3.5">
                      <Mail
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-[#C9A45C]"
                        strokeWidth={1.65}
                      />
                      <a
                        href={`mailto:${CONTACT_CONFIG.businessEmail}`}
                        className="break-all text-[14.5px] text-[#E6EEEA] transition-colors hover:text-[#F3DC8A]"
                      >
                        {CONTACT_CONFIG.businessEmail}
                      </a>
                    </div>
                  )}
                  {CONTACT_CONFIG.businessAddress && (
                    <div className="flex items-start gap-3.5">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]"
                        strokeWidth={1.65}
                      />
                      <span className="text-[14.5px] leading-[1.55] text-[#E6EEEA]">
                        {CONTACT_CONFIG.businessAddress}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column: Premium Glassmorphism FREE Estimate Form */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.82, delay: 0.1, ease: EASE_CINEMA }}
            className="lg:col-span-7"
          >
            <div className="relative rounded-2xl border border-[#C9A45C]/30 bg-gradient-to-br from-[#0F392D]/74 via-[#09271E]/82 to-[#061C15]/90 p-5 backdrop-blur-md shadow-[0_30px_76px_-26px_rgba(0,0,0,0.78),0_0_32px_-16px_rgba(201,164,92,0.18)] sm:p-9 lg:p-10">
              {/* Top metallic light catch */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C97D]/60 to-transparent"
              />

              {isSubmitted ? (
                <div className="py-12 text-center sm:py-16">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#E6C97D]/55 bg-[#0A3024] text-[#F0D58C]">
                    <CheckCircle2 className="h-8 w-8" strokeWidth={1.6} />
                  </div>
                  <h3 className="mt-6 font-display text-[24px] font-semibold tracking-[-0.02em] text-[#FFFFFF] sm:text-[26px]">
                    Estimate Request Received
                  </h3>
                  <p className="mx-auto mt-3.5 max-w-[46ch] text-[15.5px] leading-[1.7] text-[#E4ECE8]/90">
                    Thank you for contacting Air Crown! Your estimate request has
                    been received. Our team will contact you shortly to discuss your
                    service.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSubmitted(false)}
                    className="mt-8 inline-flex h-11 items-center justify-center rounded-full border border-[#C9A45C]/45 px-7 text-[14px] font-medium text-[#F0D58C] cursor-pointer transition-colors hover:border-[#E6C97D] hover:bg-[#0D3529]"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {/* 1. Full Name */}
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="mb-2 block text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                    >
                      Full Name <span className="text-[#C9A45C]">*</span>
                    </label>
                    <input
                      id="contact-full-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'error-full-name' : undefined}
                      className={`${inputBaseClass} ${
                        errors.fullName
                          ? 'border-[#E6A270]/80'
                          : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                      }`}
                    />
                    {errors.fullName && (
                      <p id="error-full-name" role="alert" className="mt-1.5 text-[12.5px] text-[#F2B888]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* 2 & 3. Email Address & Phone Number (side by side) */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                      >
                        Email Address <span className="text-[#C9A45C]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                        className={`${inputBaseClass} ${
                          errors.email
                            ? 'border-[#E6A270]/80'
                            : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                        }`}
                      />
                      {errors.email && (
                        <p id="error-email" role="alert" className="mt-1.5 text-[12.5px] text-[#F2B888]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="mb-2 block text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                      >
                        Phone Number <span className="text-[#C9A45C]">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(formatUSPhone(e.target.value));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="(555) 234-5678"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'error-phone' : undefined}
                        className={`${inputBaseClass} tabular-nums ${
                          errors.phone
                            ? 'border-[#E6A270]/80'
                            : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                        }`}
                      />
                      {errors.phone && (
                        <p id="error-phone" role="alert" className="mt-1.5 text-[12.5px] text-[#F2B888]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 4 & 5. ZIP Code & Select Service */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-zip"
                        className="mb-2 block text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                      >
                        ZIP Code <span className="text-[#C9A45C]">*</span>
                      </label>
                      <input
                        id="contact-zip"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={zipCode}
                        onChange={(e) => {
                          setZipCode(sanitizeZip(e.target.value));
                          if (errors.zipCode) setErrors((prev) => ({ ...prev, zipCode: undefined }));
                        }}
                        placeholder="12345"
                        aria-invalid={Boolean(errors.zipCode)}
                        aria-describedby={errors.zipCode ? 'error-zip' : undefined}
                        className={`${inputBaseClass} tabular-nums ${
                          errors.zipCode
                            ? 'border-[#E6A270]/80'
                            : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                        }`}
                      />
                      {errors.zipCode && (
                        <p id="error-zip" role="alert" className="mt-1.5 text-[12.5px] text-[#F2B888]">
                          {errors.zipCode}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-service"
                        className="mb-2 block text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                      >
                        Select Service <span className="text-[#C9A45C]">*</span>
                      </label>
                      <div className="relative">
                        <select
                          id="contact-service"
                          value={service}
                          onChange={(e) => {
                            const val = e.target.value as ServiceOption | '';
                            setService(val);
                            if (val !== 'Multiple Services') setSelectedServices([]);
                            if (errors.service || errors.multipleServices) {
                              setErrors((prev) => ({
                                ...prev,
                                service: undefined,
                                multipleServices: undefined,
                              }));
                            }
                          }}
                          aria-invalid={Boolean(errors.service)}
                          aria-describedby={errors.service ? 'error-service' : undefined}
                          className={`${inputBaseClass} appearance-none pr-10 cursor-pointer ${
                            service ? 'text-[#F7F8F5]' : 'text-[#B5C6BF]/55'
                          } ${
                            errors.service
                              ? 'border-[#E6A270]/80'
                              : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
                          }`}
                        >
                          <option value="" className="bg-[#062018] text-[#B5C6BF]">
                            Choose a service
                          </option>
                          {SERVICE_OPTIONS.map((option) => (
                            <option
                              key={option}
                              value={option}
                              className="bg-[#062018] text-[#F7F8F5]"
                            >
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]"
                          strokeWidth={1.7}
                        />
                      </div>
                      {errors.service && (
                        <p id="error-service" role="alert" className="mt-1.5 text-[12.5px] text-[#F2B888]">
                          {errors.service}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Conditional Multiple Services Checkboxes */}
                  {service === 'Multiple Services' && (
                    <motion.fieldset
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: EASE_CINEMA }}
                      className="rounded-xl border border-[#C9A45C]/26 bg-[#051B14]/65 p-4"
                    >
                      <legend className="px-1 text-[12.5px] font-semibold tracking-[0.02em] text-[#F0D58C]">
                        Select Your Services <span className="text-[#C9A45C]">*</span>
                      </legend>
                      <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {INDIVIDUAL_SERVICES.map((item) => {
                          const checked = selectedServices.includes(item);
                          return (
                            <label
                              key={item}
                              className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2 text-[13.5px] transition-colors ${
                                checked
                                  ? 'border-[#E6C97D]/65 bg-[#C9A45C]/14 text-[#FFFFFF]'
                                  : 'border-[#C9A45C]/20 bg-[#072219]/60 text-[#DCE6E1]/88 hover:border-[#C9A45C]/42'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleMultipleService(item)}
                                className="sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                  checked
                                    ? 'border-[#DFBE74] bg-[#C9A45C] text-[#062018]'
                                    : 'border-[#C9A45C]/45 bg-transparent'
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" strokeWidth={2.8} />}
                              </span>
                              <span>{item}</span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.multipleServices && (
                        <p role="alert" className="mt-2 text-[12.5px] text-[#F2B888]">
                          {errors.multipleServices}
                        </p>
                      )}
                    </motion.fieldset>
                  )}

                  {/* 6 & 7. Preferred Date & Preferred Time (separate fields, side by side) */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-date"
                        className="mb-2 block text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                      >
                        Preferred Date <span className="text-[#C9A45C]">*</span>
                      </label>
                      <DatePickerField
                        id="contact-date"
                        value={preferredDate}
                        onChange={(val) => {
                          setPreferredDate(val);
                          if (errors.preferredDate) {
                            setErrors((prev) => ({ ...prev, preferredDate: undefined }));
                          }
                        }}
                        hasError={Boolean(errors.preferredDate)}
                        describedBy={errors.preferredDate ? 'error-date' : undefined}
                      />
                      {errors.preferredDate && (
                        <p id="error-date" role="alert" className="mt-1.5 text-[12.5px] text-[#F2B888]">
                          {errors.preferredDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-time"
                        className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                      >
                        <span>
                          Preferred Time <span className="text-[#C9A45C]">*</span>
                        </span>
                        <span className="text-[11px] font-normal text-[#B5C6BF]/75">
                          Local time
                        </span>
                      </label>
                      <TimePickerField
                        id="contact-time"
                        value={preferredTime}
                        onChange={(val) => {
                          setPreferredTime(val);
                          if (errors.preferredTime) {
                            setErrors((prev) => ({ ...prev, preferredTime: undefined }));
                          }
                        }}
                        hasError={Boolean(errors.preferredTime)}
                        describedBy={errors.preferredTime ? 'error-time' : undefined}
                      />
                      {errors.preferredTime && (
                        <p id="error-time" role="alert" className="mt-1.5 text-[12.5px] text-[#F2B888]">
                          {errors.preferredTime}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 8. Additional Information (optional) */}
                  <div>
                    <label
                      htmlFor="contact-info"
                      className="mb-2 block text-[13px] font-semibold tracking-[0.02em] text-[#FFFFFF]"
                    >
                      Additional Information{' '}
                      <span className="font-normal text-[#B5C6BF]/65">(optional)</span>
                    </label>
                    <textarea
                      id="contact-info"
                      rows={4}
                      value={additionalInfo}
                      onChange={(e) => setAdditionalInfo(e.target.value)}
                      placeholder="Share any details about your home or service request"
                      className="w-full resize-y rounded-xl border border-[#C9A45C]/28 bg-[#051B14]/82 px-4 py-3 text-[16px] sm:text-[14.5px] leading-[1.6] text-[#F7F8F5] placeholder:text-[#B5C6BF]/55 transition-all duration-200 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75 focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/45"
                    />
                  </div>

                  {/* Honest Error Feedback (preserves entered data) */}
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#E6A270]/45 bg-[#2A1C12]/70 px-4 py-3 text-[13.5px] leading-[1.55] text-[#F5C79D]"
                    >
                      {submitError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="pt-2">
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={
                        prefersReducedMotion || isSubmitting ? undefined : { y: -2 }
                      }
                      whileTap={
                        prefersReducedMotion || isSubmitting
                          ? undefined
                          : { scale: 0.985 }
                      }
                      transition={{ duration: 0.2, ease: EASE_CINEMA }}
                      style={{
                        background:
                          'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
                        boxShadow:
                          '0 14px 36px -12px rgba(201, 164, 92, 0.52), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
                      }}
                      className={`group relative inline-flex h-[54px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 text-[15px] font-semibold tracking-[0.015em] text-[#072119] transition-shadow duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#072018] ${
                        isSubmitting
                          ? 'opacity-80 cursor-wait'
                          : 'cursor-pointer hover:shadow-[0_18px_42px_-10px_rgba(201,164,92,0.65),inset_0_1px_0_rgba(255,248,224,0.78)]'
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
                          <Loader2
                            aria-hidden="true"
                            className="h-4 w-4 animate-spin"
                          />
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
                    </motion.button>

                    <p className="mt-4 text-center text-[12.5px] leading-[1.6] text-[#C8D6D0]/78">
                      Your preferred appointment is subject to availability. Our team
                      will contact you to confirm your service.
                    </p>
                    <p className="mt-2.5 text-center text-[12px] text-[#B5C6BF]/75">
                      By submitting this form, you acknowledge our{' '}
                      <a
                        href="/privacy-policy"
                        onClick={(e) => {
                          if (onOpenPrivacyPolicy) {
                            e.preventDefault();
                            onOpenPrivacyPolicy();
                          }
                        }}
                        className="font-medium text-[#E6C97D] underline decoration-[#C9A45C]/45 underline-offset-4 transition-colors hover:text-[#F5E2A3] hover:decoration-[#F5E2A3]"
                      >
                        Privacy Policy
                      </a>{' '}
                      and{' '}
                      <a
                        href="/terms-and-conditions"
                        onClick={(e) => {
                          if (onOpenTermsAndConditions) {
                            e.preventDefault();
                            onOpenTermsAndConditions();
                          }
                        }}
                        className="font-medium text-[#E6C97D] underline decoration-[#C9A45C]/45 underline-offset-4 transition-colors hover:text-[#F5E2A3] hover:decoration-[#F5E2A3]"
                      >
                        Terms &amp; Conditions
                      </a>
                      .
                    </p>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
