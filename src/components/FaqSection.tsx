import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { FAQ_ITEMS, type FaqItem } from '../data/faq';

export { FAQ_ITEMS, type FaqItem };

interface FaqSectionProps {
  onContact: () => void;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function FaqSection({ onContact }: FaqSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative w-full overflow-x-clip bg-[#072119] py-24 sm:py-28 lg:py-36"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #072119 0%, #0B2F24 28%, #0E372B 60%, #061C16 100%)',
      }}
    >
      {/* Subtle radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute top-[16%] left-1/2 h-[500px] w-[1000px] -translate-x-1/2 opacity-26"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(201,164,92,0.16) 0%, transparent 68%)',
          }}
        />
        <div
          className="absolute bottom-[10%] left-1/2 h-[420px] w-[900px] -translate-x-1/2 opacity-20"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(16,61,48,0.68) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Top subtle gold divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/28 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1000px] px-6 sm:px-10">
        {/* Section Header */}
        <div className="mx-auto max-w-[680px] text-center [perspective:950px]">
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
              HAVE QUESTIONS?
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A45C]"
            />
          </motion.div>

          <motion.h2
            id="faq-heading"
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
            Everything You Need to Know.
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.76, delay: 0.18, ease: EASE_CINEMA }}
            className="mx-auto mt-5 max-w-[560px] text-[15.5px] leading-[1.7] text-[#DCE6E1]/86 sm:text-[17px]"
          >
            Find helpful answers to common questions about our professional home
            services.
          </motion.p>
        </div>

        {/* Accessible Accordion Stack */}
        <div className="mt-14 space-y-3.5 sm:mt-16 sm:space-y-4 lg:mt-20">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const buttonId = `faq-trigger-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <motion.div
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.62,
                  delay: prefersReducedMotion ? 0 : Math.min(index * 0.045, 0.36),
                  ease: EASE_CINEMA,
                }}
                className={`group relative overflow-hidden rounded-2xl border backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-300 ease-out ${
                  isOpen
                    ? 'border-[#E6C97D]/62 bg-gradient-to-br from-[#124233]/80 via-[#0B2E23]/86 to-[#071E17]/92 shadow-[0_22px_50px_-20px_rgba(0,0,0,0.72),0_0_26px_-10px_rgba(201,164,92,0.28)]'
                    : 'border-[#C9A45C]/22 bg-gradient-to-br from-[#0F392D]/58 via-[#09281F]/68 to-[#061C15]/78 shadow-[0_14px_36px_-22px_rgba(0,0,0,0.58)] hover:border-[#C9A45C]/46 hover:shadow-[0_18px_42px_-20px_rgba(0,0,0,0.68),0_0_20px_-10px_rgba(201,164,92,0.18)]'
                }`}
              >
                {/* Delicate top light catch on active/hover state */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C97D]/60 to-transparent transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-65'
                  }`}
                />

                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(index)}
                    className="flex w-full items-center justify-between gap-5 px-6 py-5 text-left cursor-pointer sm:px-8 sm:py-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E5C982]"
                  >
                    <span className="font-display text-[16px] font-semibold leading-[1.4] tracking-[-0.012em] text-[#FFFFFF] transition-colors duration-200 sm:text-[18px]">
                      {item.question}
                    </span>

                    {/* Rotating Metallic Gold Plus / Minus Indicator */}
                    <span
                      aria-hidden="true"
                      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[border-color,background-color] duration-300 ${
                        isOpen
                          ? 'border-[#E6C97D]/65 bg-[#C9A45C]/16'
                          : 'border-[#C9A45C]/32 bg-[#061F17]/75 group-hover:border-[#E6C97D]/55'
                      }`}
                    >
                      {/* Horizontal bar (always visible) */}
                      <span className="absolute h-[1.75px] w-3.5 rounded-full bg-[#E6C97D]" />
                      {/* Vertical bar (smoothly rotates and fades to form minus) */}
                      <span
                        className={`absolute h-3.5 w-[1.75px] rounded-full bg-[#E6C97D] transition-all ease-out ${
                          prefersReducedMotion ? 'duration-0' : 'duration-300'
                        } ${
                          isOpen ? 'rotate-90 scale-y-0 opacity-0' : 'rotate-0 scale-y-100 opacity-100'
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                {/* Smooth Height & Opacity Panel — kept in DOM for search engine accessibility */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    prefersReducedMotion ? 'duration-0' : 'duration-400'
                  } ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-[#C9A45C]/16 px-6 pb-6 pt-4 sm:px-8 sm:pb-7 sm:pt-5">
                      <p className="max-w-[78ch] text-[15px] leading-[1.74] text-[#E6EEEA]/88 sm:text-[15.5px]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Call to Action */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.76, delay: 0.12, ease: EASE_CINEMA }}
          className="mt-16 flex flex-col items-center text-center sm:mt-20 lg:mt-24"
        >
          <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.16] tracking-[-0.025em] text-[#F7F8F5] [text-wrap:balance]">
            Still Have Questions?
          </h3>
          <p className="mt-2.5 text-[15.5px] leading-[1.6] text-[#DCE6E1]/84 sm:text-[16.5px]">
            Our team is here to help.
          </p>

          <motion.button
            type="button"
            onClick={onContact}
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_CINEMA }}
            style={{
              background:
                'linear-gradient(135deg, #DFBE74 0%, #C9A45C 52%, #B28B3E 100%)',
              boxShadow:
                '0 14px 36px -12px rgba(201, 164, 92, 0.52), inset 0 1px 0 rgba(255, 246, 214, 0.58)',
            }}
            className="group relative mt-7 inline-flex h-[52px] items-center justify-center gap-2 overflow-hidden rounded-full px-9 text-[15px] font-semibold tracking-[0.015em] text-[#072119] whitespace-nowrap shrink-0 cursor-pointer transition-shadow duration-200 hover:shadow-[0_18px_42px_-10px_rgba(201,164,92,0.65),inset_0_1px_0_rgba(255,248,224,0.78)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C982] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061C16]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
            />
            <span className="relative z-10">Contact Us</span>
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
