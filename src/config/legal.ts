export interface LegalRouteConfig {
  label: string;
  path: string;
  /** Keep false until the corresponding legal page is built to avoid broken links. */
  published: boolean;
}

export const LEGAL_ROUTES: LegalRouteConfig[] = [
  {
    label: 'Privacy Policy',
    path: '/privacy-policy',
    published: true,
  },
  {
    label: 'Terms & Conditions',
    path: '/terms-and-conditions',
    published: true,
  },
];
