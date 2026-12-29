/**
 * Local SEO preparation for future verified US service-area landing pages.
 *
 * IMPORTANT:
 * - Only add cities or regions that Air Crown Duct Cleaning genuinely serves.
 * - Keep `published: false` until each page has unique, verified local copy.
 * - Do NOT add fake city pages, doorway pages, or unverified nationwide claims.
 *
 * When a location is marked `published: true` and registered in the router,
 * the build-time SEO plugin automatically includes its URL in sitemap.xml.
 */

export interface VerifiedServiceLocation {
  /** URL slug without leading/trailing slashes, e.g. "austin-tx" */
  slug: string;
  /** Verified city name, e.g. "Austin" */
  city: string;
  /** Two-letter US state abbreviation, e.g. "TX" */
  state: string;
  /** Unique SEO title for this location landing page */
  metaTitle: string;
  /** Unique SEO description for this location landing page */
  metaDescription: string;
  /** ISO date (YYYY-MM-DD) of last verified update */
  lastModified?: string;
  /** Verified ZIP codes served in this location (optional) */
  zipCodes?: string[];
  /** Must remain false until the dedicated page is built and verified */
  published: boolean;
}

export const VERIFIED_SERVICE_LOCATIONS: VerifiedServiceLocation[] = [];

export function getPublishedLocationRoutes(): Array<{
  path: string;
  title: string;
  description: string;
  lastModified?: string;
}> {
  return VERIFIED_SERVICE_LOCATIONS.filter((loc) => loc.published).map((loc) => ({
    path: `/service-areas/${loc.slug}`,
    title: loc.metaTitle,
    description: loc.metaDescription,
    lastModified: loc.lastModified,
  }));
}
