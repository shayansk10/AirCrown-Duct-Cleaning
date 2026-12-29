import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { CONTACT_CONFIG } from '../config/contact';

interface PrivacyPolicyPageProps {
  onGoHome: () => void;
  onGoToContact: () => void;
}

interface PolicySection {
  number: string;
  id: string;
  title: string;
  content: React.ReactNode;
}

export function PrivacyPolicyPage({
  onGoHome,
  onGoToContact,
}: PrivacyPolicyPageProps) {
  const sections: PolicySection[] = [
    {
      number: '01',
      id: 'introduction',
      title: 'Introduction',
      content: (
        <p>
          Welcome to Air Crown Duct Cleaning (&ldquo;Air Crown,&rdquo; &ldquo;we,&rdquo;
          &ldquo;our,&rdquo; or &ldquo;us&rdquo;). This Privacy Policy explains what
          information may be collected when you visit our website or submit a FREE
          estimate request, how that information is used, and the ways you can reach
          us with privacy-related questions. By using this website or submitting a
          form, you acknowledge the practices described in this policy.
        </p>
      ),
    },
    {
      number: '02',
      id: 'information-we-collect',
      title: 'Information We Collect',
      content: (
        <>
          <p>
            When you voluntarily submit an estimate request through our website
            contact form, we collect the following information:
          </p>
          <ul className="mt-4 space-y-2 pl-5 list-disc marker:text-[#C9A45C]">
            <li>Full name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>ZIP code</li>
            <li>Requested services (including individual selections when choosing multiple services)</li>
            <li>Preferred appointment date</li>
            <li>Preferred appointment time</li>
            <li>Additional information voluntarily submitted by customers</li>
          </ul>
          <p className="mt-4">
            We do not require you to create a user account to browse our website or
            submit an estimate inquiry.
          </p>
        </>
      ),
    },
    {
      number: '03',
      id: 'how-we-use-your-information',
      title: 'How We Use Your Information',
      content: (
        <>
          <p>
            We use the information you submit solely for legitimate business
            purposes related to your inquiry, including to:
          </p>
          <ul className="mt-4 space-y-2 pl-5 list-disc marker:text-[#C9A45C]">
            <li>Respond to your inquiries and service questions</li>
            <li>Prepare and provide requested service estimates</li>
            <li>Coordinate and confirm preferred appointment dates and times</li>
            <li>Communicate with you regarding your requested home services</li>
            <li>Maintain the proper operation and usability of this website</li>
          </ul>
        </>
      ),
    },
    {
      number: '04',
      id: 'estimate-requests',
      title: 'Estimate Requests and Appointment Communications',
      content: (
        <p>
          Submitting the estimate request form sends your details to our team so we
          can review your service needs and contact you using the email address or
          phone number you provided. Preferred dates and times submitted through the
          website represent scheduling requests and remain subject to availability
          until confirmed by our team. Where automated confirmation emails are
          enabled, you may also receive an acknowledgment email sent to the address
          provided on the form.
        </p>
      ),
    },
    {
      number: '05',
      id: 'third-party-services',
      title: 'Third-Party Services, Including EmailJS',
      content: (
        <p>
          We use third-party service providers to help operate our website and
          deliver form submissions. Specifically, our website contact form uses{' '}
          <strong className="font-semibold text-[#F7F8F5]">EmailJS</strong> to
          process submitted estimate requests and route email notifications between
          you and our team. Information submitted through the form is transmitted to
          EmailJS for the purpose of sending those email messages. Your use of our
          website may also involve standard hosting, content delivery, and web font
          providers required to load pages properly. We encourage you to review the
          privacy policies of any third-party providers whose services you interact
          with.
        </p>
      ),
    },
    {
      number: '06',
      id: 'cookies-and-storage',
      title: 'Cookies and Browser Storage',
      content: (
        <p>
          This website is designed to function cleanly without requiring invasive
          tracking. Your browser and our hosting infrastructure may use standard
          technical mechanisms—such as temporary caching, essential session storage,
          or similar browser storage—to support normal page performance, asset
          loading, and site functionality. You can adjust or clear cookies and local
          browser storage at any time through your web browser settings.
        </p>
      ),
    },
    {
      number: '07',
      id: 'information-sharing',
      title: 'Information Sharing',
      content: (
        <p>
          We do not sell your personal information submitted through this website.
          Information may be shared only as reasonably necessary to operate our
          website and deliver email communications (such as through EmailJS), to
          fulfill a service request you initiate, to protect the rights or safety of
          our customers and business, or when disclosure is required by applicable
          law or legal process.
        </p>
      ),
    },
    {
      number: '08',
      id: 'data-security',
      title: 'Data Security',
      content: (
        <p>
          We take reasonable steps to handle information submitted through our
          website responsibly and avoid exposing unnecessary sensitive details in
          the browser. However, no method of transmitting data over the internet or
          storing electronic communications is completely immune from risk, and we
          cannot guarantee absolute security of information transmitted online. Please
          avoid submitting sensitive financial, identification, or confidential
          records through the general estimate form.
        </p>
      ),
    },
    {
      number: '09',
      id: 'data-retention',
      title: 'Data Retention',
      content: (
        <p>
          We retain submitted inquiry and estimate information for as long as it is
          reasonably needed to respond to your request, coordinate and provide
          requested services, communicate regarding follow-up questions, maintain
          ordinary business correspondence, or meet applicable legal and record-keeping
          obligations.
        </p>
      ),
    },
    {
      number: '10',
      id: 'your-privacy-rights',
      title: 'Your Privacy Rights',
      content: (
        <p>
          If you have submitted personal information through our website and would
          like to ask what information we received, request a correction to your
          contact details, or ask that your submitted inquiry information be deleted
          where practical, please reach out to us through the contact method listed
          below. We will review and respond to reasonable requests in a timely
          manner.
        </p>
      ),
    },
    {
      number: '11',
      id: 'third-party-links',
      title: 'Third-Party Links, Including Instagram',
      content: (
        <p>
          Our website includes links to external platforms operated independently of
          Air Crown, including our official Instagram account at{' '}
          <a
            href={CONTACT_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#E6C97D] underline decoration-[#C9A45C]/50 underline-offset-4 transition-colors hover:text-[#F5E2A3] hover:decoration-[#F5E2A3]"
          >
            <span>{CONTACT_CONFIG.instagramHandle}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
          . When you leave our website to visit a third-party platform, any
          information you share there is governed by that platform&apos;s own privacy
          policy and terms rather than this Privacy Policy.
        </p>
      ),
    },
    {
      number: '12',
      id: 'childrens-privacy',
      title: "Children's Privacy",
      content: (
        <p>
          Our home services and estimate request form are intended for homeowners
          and authorized adults. We do not knowingly collect personal information
          from children through this website. If you believe a child has submitted
          information to us through the form, please contact us so we can review and
          remove it where appropriate.
        </p>
      ),
    },
    {
      number: '13',
      id: 'changes-to-policy',
      title: 'Changes to This Privacy Policy',
      content: (
        <p>
          We may update this Privacy Policy from time to time to reflect changes in
          our website features, third-party tools, or business practices. Any updates
          will be posted directly on this page and take effect upon posting.
        </p>
      ),
    },
    {
      number: '14',
      id: 'contact-information',
      title: 'Contact Information',
      content: (
        <>
          <p>
            If you have questions about this Privacy Policy or wish to submit a
            privacy-related request regarding information you provided to Air Crown
            Duct Cleaning, please contact us through either of the following official
            channels:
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
      aria-labelledby="privacy-policy-heading"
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
            id="privacy-policy-heading"
            className="font-display text-[clamp(2.2rem,4.6vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#F7F8F5]"
          >
            Privacy Policy
          </h1>

          <p className="mt-4 max-w-[65ch] text-[15.5px] leading-[1.7] text-[#D7E3DD]/85 sm:text-[16.5px]">
            Air Crown Duct Cleaning &mdash; How we collect, use, and handle
            information submitted through this website.
          </p>
        </header>

        {/* Policy Sections */}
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
