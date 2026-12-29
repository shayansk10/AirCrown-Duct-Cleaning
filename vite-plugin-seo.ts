import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import { CONTACT_CONFIG } from './src/config/contact.ts';
import { LEGAL_ROUTES } from './src/config/legal.ts';
import { getPublishedLocationRoutes } from './src/config/locations.ts';
import { FAQ_ITEMS } from './src/data/faq.ts';
import { SERVICES } from './src/data/services.ts';

interface SeoPluginOptions {
  siteUrl?: string;
  googleSiteVerification?: string;
}

const BRAND_NAME = 'Air Crown Duct Cleaning';
const BRAND_TAGLINE = 'Cleaner Ducts. Fresher Homes.';
const OG_IMAGE_PATH = '/og-image.png';
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;
const OG_IMAGE_ALT =
  'Air Crown Duct Cleaning — Cleaner Ducts. Fresher Homes. Air Ducts, Dryer Vents, HVAC, and Chimneys.';
const LOGO_PUBLIC_PATH =
  '/assets/aistudio/Air_Crown_Duct_Cleaning_Emblem_fdbe7c47.png';

const HOME_TITLE = 'Air Crown Duct Cleaning | Air Duct & Dryer Vent Cleaning';
const HOME_DESCRIPTION =
  'Professional air duct cleaning, dryer vent cleaning, HVAC services, and chimney cleaning. Request your FREE estimate from Air Crown Duct Cleaning today.';

const LEGAL_META: Record<
  string,
  { title: string; description: string; heading: string; intro: string }
> = {
  '/privacy-policy': {
    title: 'Privacy Policy | Air Crown Duct Cleaning',
    description:
      'Learn how Air Crown Duct Cleaning collects, uses, and handles information submitted through our website and estimate request form, including EmailJS processing.',
    heading: 'Privacy Policy',
    intro:
      'How Air Crown Duct Cleaning collects, uses, and handles information submitted through our website and estimate request form, including third-party services such as EmailJS and links to our official Instagram account.',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | Air Crown Duct Cleaning',
    description:
      'Review the Terms & Conditions for Air Crown Duct Cleaning, covering website use, FREE estimate requests, scheduling, and home service terms.',
    heading: 'Terms & Conditions',
    intro:
      'Terms governing use of the Air Crown Duct Cleaning website, FREE estimate requests, appointment scheduling, and professional home services including Air Duct Cleaning, Dryer Vent Cleaning, HVAC Services, and Chimney Cleaning.',
  },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeSiteUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

function buildHeadBlock(params: {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImageUrl: string;
  googleSiteVerification: string;
  jsonLd: unknown;
}): string {
  const {
    title,
    description,
    canonicalUrl,
    ogImageUrl,
    googleSiteVerification,
    jsonLd,
  } = params;

  const lines: string[] = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="index, follow" />`,
  ];

  if (canonicalUrl) {
    lines.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
  }

  if (googleSiteVerification) {
    lines.push(
      `<meta name="google-site-verification" content="${escapeHtml(googleSiteVerification)}" />`
    );
  }

  lines.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(BRAND_NAME)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );

  if (canonicalUrl) {
    lines.push(`<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`);
  }

  lines.push(
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(OG_IMAGE_ALT)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(OG_IMAGE_ALT)}" />`,
    `<script type="application/ld+json">\n${serializeJsonLd(jsonLd)}\n    </script>`
  );

  return lines.map((line) => `    ${line}`).join('\n');
}

function buildHomeJsonLd(siteUrl: string) {
  const homeUrl = siteUrl ? `${siteUrl}/` : undefined;
  const orgId = siteUrl ? `${siteUrl}/#organization` : '#organization';
  const websiteId = siteUrl ? `${siteUrl}/#website` : '#website';

  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': orgId,
    name: BRAND_NAME,
    slogan: BRAND_TAGLINE,
    description:
      'Air Crown Duct Cleaning provides professional residential air duct cleaning, dryer vent cleaning, HVAC services, and chimney cleaning.',
    sameAs: [CONTACT_CONFIG.instagramUrl],
  };

  if (homeUrl) organization.url = homeUrl;
  if (siteUrl) {
    organization.logo = {
      '@type': 'ImageObject',
      url: `${siteUrl}${LOGO_PUBLIC_PATH}`,
    };
    organization.image = `${siteUrl}${OG_IMAGE_PATH}`;
  }

  const website: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: BRAND_NAME,
    description: HOME_DESCRIPTION,
    inLanguage: 'en-US',
    publisher: { '@id': orgId },
  };
  if (homeUrl) website.url = homeUrl;

  const serviceNodes = SERVICES.map((service) => {
    const node: Record<string, unknown> = {
      '@type': 'Service',
      '@id': siteUrl ? `${siteUrl}/#service-${service.id}` : `#service-${service.id}`,
      name: service.title,
      serviceType: service.serviceType,
      description: service.description,
      provider: { '@id': orgId },
      offers: {
        '@type': 'Offer',
        name: `FREE ${service.title} Estimate`,
        price: '0',
        priceCurrency: 'USD',
        description: `Request a FREE estimate for ${service.title.toLowerCase()}. Final service pricing depends on scope and property conditions.`,
      },
    };
    if (siteUrl) node.url = `${siteUrl}/#services`;
    return node;
  });

  const faqNode = {
    '@type': 'FAQPage',
    '@id': siteUrl ? `${siteUrl}/#faq` : '#faq',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organization, website, ...serviceNodes, faqNode],
  };
}

function buildLegalJsonLd(
  routePath: string,
  title: string,
  description: string,
  siteUrl: string
) {
  const orgId = siteUrl ? `${siteUrl}/#organization` : '#organization';
  const pageUrl = siteUrl ? `${siteUrl}${routePath}` : '';

  const webPage: Record<string, unknown> = {
    '@type': 'WebPage',
    name: title,
    description,
    inLanguage: 'en-US',
    isPartOf: {
      '@id': siteUrl ? `${siteUrl}/#website` : '#website',
    },
    publisher: {
      '@type': 'Organization',
      '@id': orgId,
      name: BRAND_NAME,
      sameAs: [CONTACT_CONFIG.instagramUrl],
    },
  };

  if (pageUrl) {
    webPage['@id'] = `${pageUrl}#webpage`;
    webPage.url = pageUrl;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [webPage],
  };
}

function buildHomeNoscript(): string {
  const serviceItems = SERVICES.map(
    (s) =>
      `<li><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.description)}</p></li>`
  ).join('');
  const faqItems = FAQ_ITEMS.map(
    (f) =>
      `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`
  ).join('');

  return `<noscript><div style="max-width:900px;margin:0 auto;padding:2rem 1.5rem;font-family:sans-serif;color:#f7f8f5;background:#021a12;"><h1>${escapeHtml(BRAND_TAGLINE)}</h1><p>${escapeHtml(HOME_DESCRIPTION)}</p><section><h2>Our Services</h2><ul>${serviceItems}</ul></section><section><h2>Frequently Asked Questions</h2>${faqItems}</section><nav><a href="/privacy-policy">Privacy Policy</a> | <a href="/terms-and-conditions">Terms &amp; Conditions</a> | <a href="${escapeHtml(CONTACT_CONFIG.instagramUrl)}">Instagram</a></nav></div></noscript>`;
}

function buildLegalNoscript(heading: string, intro: string): string {
  return `<noscript><div style="max-width:900px;margin:0 auto;padding:2rem 1.5rem;font-family:sans-serif;color:#f7f8f5;background:#021a12;"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(intro)}</p><nav><a href="/">Back to Home</a> | <a href="/privacy-policy">Privacy Policy</a> | <a href="/terms-and-conditions">Terms &amp; Conditions</a> | <a href="${escapeHtml(CONTACT_CONFIG.instagramUrl)}">Instagram</a></nav></div></noscript>`;
}

function replaceSeoSlot(html: string, replacement: string): string {
  const marker = /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/;
  if (!marker.test(html)) {
    throw new Error('Missing <!-- SEO_HEAD_START --> / <!-- SEO_HEAD_END --> markers in index.html');
  }
  return html.replace(
    marker,
    `<!-- SEO_HEAD_START -->\n${replacement}\n    <!-- SEO_HEAD_END -->`
  );
}

function replaceNoscriptSlot(html: string, replacement: string): string {
  const marker = /<!-- SEO_NOSCRIPT_START -->[\s\S]*?<!-- SEO_NOSCRIPT_END -->/;
  if (!marker.test(html)) {
    return html;
  }
  return html.replace(
    marker,
    `<!-- SEO_NOSCRIPT_START -->\n    ${replacement}\n    <!-- SEO_NOSCRIPT_END -->`
  );
}

export function airCrownSeoPlugin(options: SeoPluginOptions): Plugin {
  const siteUrl = normalizeSiteUrl(options.siteUrl);
  const googleSiteVerification = (options.googleSiteVerification ?? '').trim();

  return {
    name: 'air-crown-seo-prerender',
    apply: 'build',
    closeBundle(error?: Error): void {
      if (error) return;

      const distDir = path.resolve(import.meta.dirname, 'dist');
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const baseTemplate = fs.readFileSync(indexHtmlPath, 'utf-8');
      const ogImageUrl = siteUrl ? `${siteUrl}${OG_IMAGE_PATH}` : OG_IMAGE_PATH;

      // 1. Update homepage dist/index.html
      const homeHead = buildHeadBlock({
        title: HOME_TITLE,
        description: HOME_DESCRIPTION,
        canonicalUrl: siteUrl ? `${siteUrl}/` : '',
        ogImageUrl,
        googleSiteVerification,
        jsonLd: buildHomeJsonLd(siteUrl),
      });
      let homeHtml = replaceSeoSlot(baseTemplate, homeHead);
      homeHtml = replaceNoscriptSlot(homeHtml, buildHomeNoscript());
      fs.writeFileSync(indexHtmlPath, homeHtml, 'utf-8');

      // 2. Generate route-specific static HTML files for published legal pages
      const publishedLegalRoutes = LEGAL_ROUTES.filter((r) => r.published);
      for (const route of publishedLegalRoutes) {
        const meta = LEGAL_META[route.path];
        if (!meta) continue;

        const routeDir = path.join(distDir, route.path.replace(/^\/+/, ''));
        fs.mkdirSync(routeDir, { recursive: true });

        const routeHead = buildHeadBlock({
          title: meta.title,
          description: meta.description,
          canonicalUrl: siteUrl ? `${siteUrl}${route.path}` : '',
          ogImageUrl,
          googleSiteVerification,
          jsonLd: buildLegalJsonLd(route.path, meta.title, meta.description, siteUrl),
        });
        let routeHtml = replaceSeoSlot(baseTemplate, routeHead);
        routeHtml = replaceNoscriptSlot(
          routeHtml,
          buildLegalNoscript(meta.heading, meta.intro)
        );
        fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml, 'utf-8');
      }

      // 3. Emit optimized robots.txt
      const robotsLines = [
        'User-agent: *',
        'Allow: /',
        '',
        ...(siteUrl
          ? [`Sitemap: ${siteUrl}/sitemap.xml`]
          : ['# Set VITE_SITE_URL to your production domain and rebuild to include the Sitemap URL']),
        '',
      ];
      fs.writeFileSync(
        path.join(distDir, 'robots.txt'),
        robotsLines.join('\n'),
        'utf-8'
      );

      // 4. Emit valid sitemap.xml containing only published, indexable pages
      const todayIso = new Date().toISOString().split('T')[0];
      const sitemapEntries: Array<{
        path: string;
        lastmod: string;
        changefreq: string;
        priority: string;
      }> = [
        { path: '/', lastmod: todayIso, changefreq: 'weekly', priority: '1.0' },
        ...publishedLegalRoutes.map((route) => ({
          path: route.path,
          lastmod: todayIso,
          changefreq: 'yearly',
          priority: '0.3',
        })),
        ...getPublishedLocationRoutes().map((loc) => ({
          path: loc.path,
          lastmod: loc.lastModified ?? todayIso,
          changefreq: 'monthly',
          priority: '0.8',
        })),
      ];

      const sitemapXml = siteUrl
        ? [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...sitemapEntries.map(
              (entry) =>
                `  <url>\n    <loc>${escapeXml(`${siteUrl}${entry.path}`)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n    <changefreq>${escapeXml(entry.changefreq)}</changefreq>\n    <priority>${escapeXml(entry.priority)}</priority>\n  </url>`
            ),
            '</urlset>',
            '',
          ].join('\n')
        : [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            '  <!-- Set VITE_SITE_URL to your production domain and rebuild to populate indexable URLs. -->',
            '</urlset>',
            '',
          ].join('\n');

      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
    },
  };
}
