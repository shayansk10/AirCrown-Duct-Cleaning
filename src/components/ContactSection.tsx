import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT_CONFIG } from '../config/contact';

interface ContactSectionProps {
  onOpenEstimate: () => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsAndConditions?: () => void;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function ContactSection({
  onOpenEstimate,
  onOpenPrivacyPolicy,
  onOpenTermsAndConditions,
}: ContactSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const hasOptionalContact = Boolean(
    CONTACT_CONFIG.businessPhone ||
      CONTACT_CONFIG.businessEmail ||
      CONTACT_CONFIG.businessAddress
  );

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative w-full scroll-mt-[76px] overflow-x-clip bg-[#103D30] py-24 sm:py-28 lg:scroll-mt-[86px] lg:py-32"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #061C16 0%, #0B3025 18%, #103D30 52%, #0D3529 84%, #08231B 100%)',
      }}
    >
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute left-1/2 top-1/2 h-[520px] w-[780px] -translate-x-1/2 -translate-y-1/2 opacity-28"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.18) 0%, transparent 66%)',
          }}
        />
      </div>

      {/* Top subtle gold divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/30 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1140px] px-6 sm:px-10 lg:px-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: EASE_CINEMA }}
          className="relative overflow-hidden rounded-3xl border border-[#C9A45C]/32 bg-gradient-to-br from-[#0F392D]/74 via-[#09271E]/82 to-[#061C15]/92 px-6 py-14 text-center shadow-[0_30px_80px_-28px_rgba(0,0,0,0.78),0_0_40px_-18px_rgba(201,164,92,0.2)] backdrop-blur-md sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        >
          {/* Top metallic light catch */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C97D]/65 to-transparent"
          />

          {/* Eyebrow */}
          <div className="mb-5 flex items-center justify-center gap-3.5">
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#C9A45C]"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C] sm:text-[12px]">
              CONTACT AIR CROWN
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A45C]"
            />
          </div>

          <h2
            id="contact-heading"
            className="mx-auto max-w-[18ch] font-display text-[clamp(2rem,4.2vw,3.3rem)] font-bold leading-[1.09] tracking-[-0.03em] text-[#F7F8F5] [text-wrap:balance]"
          >
            Ready for a Cleaner, Fresher Home?
          </h2>

          <p className="mx-auto mt-5 max-w-[52ch] text-[15.5px] leading-[1.74] text-[#DCE6E1]/88 sm:text-[17px]">
            Tell us what you need, and our team will help you take the next step
            toward a cleaner and more comfortable home.
          </p>

          {/* Prominent Gold Estimate CTA */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4">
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
                  '0 14px 36px -12px rgba(201, 164, 92, 0.55), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
              }}
              className="group relative inline-flex h-[54px] w-full max-w-[320px] items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 text-[15px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap cursor-pointer transition-shadow duration-200 hover:shadow-[0_18px_44px_-10px_rgba(201,164,92,0.7),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#072018] sm:w-auto sm:max-w-none sm:px-10"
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

            <p className="text-[12.5px] font-medium tracking-[0.03em] text-[#DFBE74]/85">
              Free Estimate &bull; No Payment Required
            </p>
          </div>

          {/* Preserved Contact Information & Official Instagram Link */}
          <div className="mx-auto mt-10 flex max-w-[680px] flex-col items-center gap-4 border-t border-[#C9A45C]/18 pt-8">
            <a
              href={CONTACT_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full border border-[#C9A45C]/30 bg-[#051B14]/72 px-5 py-2.5 text-[14px] font-medium text-[#E6EEEA] transition-all duration-200 hover:border-[#E6C97D]/65 hover:text-[#F5E2A3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982]"
            >
              <Instagram
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#E6C97D]"
                strokeWidth={1.7}
              />
              <span>{CONTACT_CONFIG.instagramHandle}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[#C9A45C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>

            {hasOptionalContact && (
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[14px] text-[#DCE6E1]/88">
                {CONTACT_CONFIG.businessPhone && (
                  <a
                    href={`tel:${CONTACT_CONFIG.businessPhone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#F3DC8A]"
                  >
                    <Phone aria-hidden="true" className="h-4 w-4 text-[#C9A45C]" strokeWidth={1.65} />
                    <span>{CONTACT_CONFIG.businessPhone}</span>
                  </a>
                )}
                {CONTACT_CONFIG.businessEmail && (
                  <a
                    href={`mailto:${CONTACT_CONFIG.businessEmail}`}
                    className="inline-flex items-center gap-2 break-all transition-colors hover:text-[#F3DC8A]"
                  >
                    <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-[#C9A45C]" strokeWidth={1.65} />
                    <span>{CONTACT_CONFIG.businessEmail}</span>
                  </a>
                )}
                {CONTACT_CONFIG.businessAddress && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-[#C9A45C]" strokeWidth={1.65} />
                    <span>{CONTACT_CONFIG.businessAddress}</span>
                  </span>
                )}
              </div>
            )}

            <p className="mt-1 text-[12px] text-[#B5C6BF]/72">
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  if (onOpenPrivacyPolicy) {
                    e.preventDefault();
                    onOpenPrivacyPolicy();
                  }
                }}
                className="text-[#E6C97D]/90 underline decoration-[#C9A45C]/40 underline-offset-4 hover:text-[#F5E2A3]"
              >
                Privacy Policy
              </a>
              <span className="mx-2 text-[#C9A45C]/40">&bull;</span>
              <a
                href="/terms-and-conditions"
                onClick={(e) => {
                  if (onOpenTermsAndConditions) {
                    e.preventDefault();
                    onOpenTermsAndConditions();
                  }
                }}
                className="text-[#E6C97D]/90 underline decoration-[#C9A45C]/40 underline-offset-4 hover:text-[#F5E2A3]"
              >
                Terms &amp; Conditions
              </a>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
