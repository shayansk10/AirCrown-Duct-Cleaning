import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { CONTACT_CONFIG, INDIVIDUAL_SERVICES } from '../config/contact';

interface TermsAndConditionsPageProps {
  onGoHome: () => void;
  onGoToContact: () => void;
  onOpenPrivacyPolicy: () => void;
}

interface TermsSection {
  number: string;
  id: string;
  title: string;
  content: React.ReactNode;
}

export function TermsAndConditionsPage({
  onGoHome,
  onGoToContact,
  onOpenPrivacyPolicy,
}: TermsAndConditionsPageProps) {
  const sections: TermsSection[] = [
    {
      number: '01',
      id: 'introduction',
      title: 'Introduction',
      content: (
        <p>
          Welcome to Air Crown Duct Cleaning (&ldquo;Air Crown,&rdquo; &ldquo;we,&rdquo;
          &ldquo;our,&rdquo; or &ldquo;us&rdquo;). These Terms &amp; Conditions govern
          your use of the Air Crown website and any inquiries or requests submitted
          through it for our professional home services. By accessing this website or
          submitting an estimate request, you agree to review and abide by these terms.
        </p>
      ),
    },
    {
      number: '02',
      id: 'our-services',
      title: 'Our Services',
      content: (
        <>
          <p>
            Air Crown provides information about and accepts estimate requests for the
            following professional home services:
          </p>
          <ul className="mt-4 space-y-2 pl-5 list-disc marker:text-[#C9A45C]">
            {INDIVIDUAL_SERVICES.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
          <p className="mt-4">
            Service availability depends on the customer&apos;s location, the condition
            of the relevant system or property, and the specific requirements of each
            request. Air Crown reserves the right to determine whether a requested
            service can be performed following review or inspection.
          </p>
        </>
      ),
    },
    {
      number: '03',
      id: 'estimates-and-pricing',
      title: 'FREE Estimates and Pricing',
      content: (
        <p>
          Requesting a FREE estimate through this website does not create a confirmed
          booking, service agreement, or payment obligation. Any estimate provided is
          based on the information available at the time of inquiry. Final pricing
          depends on the agreed service scope and actual property conditions. Any
          additional charges beyond the agreed scope must be communicated to the
          customer before additional work proceeds.
        </p>
      ),
    },
    {
      number: '04',
      id: 'appointment-scheduling',
      title: 'Appointment Scheduling',
      content: (
        <p>
          Preferred appointment dates and times submitted through the website estimate
          form represent scheduling requests only. All appointments are subject to
          availability and are not confirmed until Air Crown directly contacts you and
          confirms the scheduled date and time.
        </p>
      ),
    },
    {
      number: '05',
      id: 'customer-responsibilities',
      title: 'Customer Responsibilities',
      content: (
        <>
          <p>To help us review and carry out requested services smoothly, customers should:</p>
          <ul className="mt-4 space-y-2 pl-5 list-disc marker:text-[#C9A45C]">
            <li>Provide accurate and up-to-date contact and service request information</li>
            <li>Ensure safe, clear access to the required service areas during scheduled visits</li>
            <li>Share relevant information about existing system conditions, prior issues, or access limitations</li>
          </ul>
        </>
      ),
    },
    {
      number: '06',
      id: 'payments',
      title: 'Payments',
      content: (
        <p>
          Applicable payment amounts, accepted payment methods, and payment timing will
          be communicated to the customer prior to service. No payment is collected
          through this website&apos;s estimate request form.
        </p>
      ),
    },
    {
      number: '07',
      id: 'cancellations-and-rescheduling',
      title: 'Cancellations and Rescheduling',
      content: (
        <p>
          If you need to cancel or reschedule a requested or confirmed appointment,
          please contact Air Crown as soon as possible so we can coordinate alternative
          arrangements and update our schedule accordingly.
        </p>
      ),
    },
    {
      number: '08',
      id: 'service-conditions-and-limitations',
      title: 'Service Conditions and Limitations',
      content: (
        <p>
          Actual service outcomes may vary depending on property conditions, the age
          and condition of existing equipment or ductwork, pre-existing damage, and
          overall accessibility. Visual examples or descriptions presented on this
          website are for general illustrative purposes only. Air Crown does not make
          blanket health, safety, energy-saving, or performance guarantees.
        </p>
      ),
    },
    {
      number: '09',
      id: 'website-usage',
      title: 'Website Usage',
      content: (
        <p>
          You agree to use this website solely for lawful purposes and in a manner that
          does not disrupt or impair its operation. You must not submit fraudulent or
          misleading information, spam, automated bulk inquiries, or malicious content
          through the website or its estimate request form.
        </p>
      ),
    },
    {
      number: '10',
      id: 'intellectual-property',
      title: 'Intellectual Property',
      content: (
        <p>
          All Air Crown branding, logos, visual designs, videos, imagery, text, and
          other original content displayed on this website belong to Air Crown or are
          used with permission. Website branding, logos, and original content may not
          be copied, reproduced, distributed, or used without appropriate prior
          permission.
        </p>
      ),
    },
    {
      number: '11',
      id: 'third-party-services-and-links',
      title: 'Third-Party Services and Links',
      content: (
        <p>
          This website relies on third-party services and includes links to external
          platforms that operate independently of Air Crown. In particular, our estimate
          request form uses{' '}
          <strong className="font-semibold text-[#F7F8F5]">EmailJS</strong> to route
          email notifications, and our website links to our official Instagram account
          at{' '}
          <a
            href={CONTACT_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#E6C97D] underline decoration-[#C9A45C]/50 underline-offset-4 transition-colors hover:text-[#F5E2A3] hover:decoration-[#F5E2A3]"
          >
            <span>{CONTACT_CONFIG.instagramHandle}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
          . Air Crown is not responsible for the content, availability, terms, or
          practices of third-party services or external websites.
        </p>
      ),
    },
    {
      number: '12',
      id: 'limitation-of-liability',
      title: 'Limitation of Liability',
      content: (
        <p>
          To the extent permitted by applicable law, Air Crown shall not be liable for
          indirect, incidental, or consequential damages arising solely from your use
          of or inability to use this website, temporary website interruptions, or
          reliance on general informational content provided here. Nothing in these
          Terms &amp; Conditions excludes or limits liability that cannot legally be
          excluded or restricts any mandatory consumer rights available to you under
          applicable law.
        </p>
      ),
    },
    {
      number: '13',
      id: 'privacy-policy',
      title: 'Privacy Policy',
      content: (
        <p>
          Your use of this website and submission of personal details through our
          estimate form are also described in our{' '}
          <a
            href="/privacy-policy"
            onClick={(e) => {
              e.preventDefault();
              onOpenPrivacyPolicy();
            }}
            className="font-medium text-[#E6C97D] underline decoration-[#C9A45C]/50 underline-offset-4 transition-colors hover:text-[#F5E2A3] hover:decoration-[#F5E2A3]"
          >
            Privacy Policy
          </a>
          , which explains what information is collected, how it is used, and how third
          parties such as EmailJS process form submissions.
        </p>
      ),
    },
    {
      number: '14',
      id: 'changes-to-terms',
      title: 'Changes to These Terms',
      content: (
        <p>
          We may update these Terms &amp; Conditions from time to time when our
          business practices, service offerings, or website functionality change. Any
          updates will be posted on this page and apply going forward upon posting.
        </p>
      ),
    },
    {
      number: '15',
      id: 'contact-information',
      title: 'Contact Information',
      content: (
        <>
          <p>
            If you have questions about these Terms &amp; Conditions or an estimate
            request submitted to Air Crown Duct Cleaning, please reach out through
            either of the following official channels:
          </p>
          <ul className="mt-4 space-y-2.5 pl-5 list-disc marker:text-[#C9A45C]">
            <li>
              <strong className="font-semibold text-[#F7F8F5]">
                Website Contact Form:{' '}
              </strong>
              <button
                type="button"
                onClick={onGoToContact}
                className="font-medium text-[#E6C97D] underline decoration-[#C9A45C]/50 underline-offset-4 transition-colors hover:text-[#F5E2A3] hover:decoration-[#F5E2A3] cursor-pointer"
              >
                Go to the Air Crown Contact &amp; Estimate Form
              </button>
            </li>
            <li>
              <strong className="font-semibold text-[#F7F8F5]">
                Official Instagram:{' '}
              </strong>
              <a
                href={CONTACT_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#E6C97D] underline decoration-[#C9A45C]/50 underline-offset-4 transition-colors hover:text-[#F5E2A3] hover:decoration-[#F5E2A3]"
              >
                <span>{CONTACT_CONFIG.instagramUrl}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </>
      ),
    },
  ];

  return (
    <article
      aria-labelledby="terms-and-conditions-heading"
      className="relative w-full overflow-x-clip bg-[#072119] pb-24 pt-32 sm:pb-28 sm:pt-36 lg:pb-36 lg:pt-40"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #041811 0%, #08261D 18%, #0A2C22 60%, #061D16 100%)',
      }}
    >
      {/* Subtle static ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-25"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(201,164,92,0.18) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[900px] px-6 sm:px-10">
        {/* Return Link */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="group inline-flex items-center gap-2 text-[13.5px] font-medium text-[#E6C97D] transition-colors hover:text-[#F5E2A3] focus:outline-none focus-visible:underline"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>Back to Home</span>
        </a>

        {/* Page Heading */}
        <header className="mt-8 border-b border-[#C9A45C]/25 pb-10 sm:mt-10 sm:pb-12">
          <div className="mb-4 flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="h-[1px] w-8 bg-gradient-to-r from-[#C9A45C] to-[#C9A45C]/35"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C] sm:text-[12px]">
              LEGAL INFORMATION
            </span>
          </div>

          <h1
            id="terms-and-conditions-heading"
            className="font-display text-[clamp(2.2rem,4.6vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#F7F8F5]"
          >
            Terms &amp; Conditions
          </h1>

          <p className="mt-4 max-w-[65ch] text-[15.5px] leading-[1.7] text-[#D7E3DD]/85 sm:text-[16.5px]">
            Air Crown Duct Cleaning &mdash; Terms governing the use of this website
            and requests for our professional home services.
          </p>
        </header>

        {/* Terms Sections */}
        <div className="divide-y divide-[#C9A45C]/15">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`heading-${section.id}`}
              className="py-9 sm:py-11"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="shrink-0 font-display text-[13px] font-semibold tracking-[0.2em] text-[#C9A45C] tabular-nums">
                  {section.number}
                </span>
                <div className="min-w-0 flex-1">
                  <h2
                    id={`heading-${section.id}`}
                    className="font-display text-[20px] font-semibold leading-[1.3] tracking-[-0.015em] text-[#FFFFFF] sm:text-[22px]"
                  >
                    {section.title}
                  </h2>
                  <div className="mt-3.5 max-w-[70ch] text-[15px] leading-[1.8] text-[#DCE6E1]/88 sm:text-[15.5px]">
                    {section.content}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
