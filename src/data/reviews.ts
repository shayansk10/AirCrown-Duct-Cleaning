export interface CustomerReview {
  id: string;
  customerName: string;
  initials: string;
  reviewText: string;
  /** Set to true only after the customer approves the wording for publication. */
  approved: boolean;
  /** Editable once confirmed by the customer. Hidden on public cards while null. */
  rating: (1 | 2 | 3 | 4 | 5) | null;
  /** Editable once confirmed by the customer. Hidden on public cards while null. */
  service: string | null;
  date?: string;
}

/**
 * Centralized customer review records.
 * These entries are reconstructed review drafts awaiting customer approval.
 * Unapproved reviews appear in development preview only and are automatically
 * excluded from production builds until `approved` is set to `true`.
 * Unconfirmed `rating` and `service` values remain `null` and hidden until confirmed.
 */
export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'kevin-lindsay',
    customerName: 'Kevin Lindsay',
    initials: 'KL',
    reviewText:
      'Great experience from start to finish. The team was professional, friendly, and thorough. Really happy with the service.',
    approved: false,
    rating: null,
    service: null,
  },
  {
    id: 'steve-diamond',
    customerName: 'Steve Diamond',
    initials: 'SD',
    reviewText:
      'Scheduling was easy, and the entire process went smoothly. I really appreciated the professionalism and attention to detail.',
    approved: false,
    rating: null,
    service: null,
  },
  {
    id: 'donald-brown',
    customerName: 'Donald Brown',
    initials: 'DB',
    reviewText:
      'Very pleased with the service. The team took their time and made sure everything was taken care of properly.',
    approved: false,
    rating: null,
    service: null,
  },
  {
    id: 'karen-stone',
    customerName: 'Karen Stone',
    initials: 'KS',
    reviewText:
      'Wonderful experience! Friendly service and great attention to detail. I would definitely recommend them.',
    approved: false,
    rating: null,
    service: null,
  },
  {
    id: 'daniel-hall',
    customerName: 'Daniel Hall',
    initials: 'DH',
    reviewText:
      'Professional, courteous, and easy to work with. Overall, a very positive experience.',
    approved: false,
    rating: null,
    service: null,
  },
  {
    id: 'adolph-judd',
    customerName: 'Adolph Judd',
    initials: 'AJ',
    reviewText:
      'Really happy with the quality of service. Everything was handled professionally, and I would gladly use their services again.',
    approved: false,
    rating: null,
    service: null,
  },
];

export function getInitials(name: string, explicitInitials?: string): string {
  if (explicitInitials && explicitInitials.trim().length > 0) {
    return explicitInitials.trim().slice(0, 2).toUpperCase();
  }
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
