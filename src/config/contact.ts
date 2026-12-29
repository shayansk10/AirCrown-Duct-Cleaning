export interface ContactConfig {
  instagramHandle: string;
  instagramUrl: string;
  /** Optional configurable business contact details (leave null until confirmed). */
  businessPhone: string | null;
  businessEmail: string | null;
  businessAddress: string | null;
}

export const CONTACT_CONFIG: ContactConfig = {
  instagramHandle: '@aircrown_duct_cleaning',
  instagramUrl: 'https://www.instagram.com/aircrown_duct_cleaning/',
  businessPhone: null,
  businessEmail: null,
  businessAddress: null,
};

export const SERVICE_OPTIONS = [
  'Air Duct Cleaning',
  'Dryer Vent Cleaning',
  'HVAC Services',
  'Chimney Cleaning',
  'Multiple Services',
] as const;

export const INDIVIDUAL_SERVICES = [
  'Air Duct Cleaning',
  'Dryer Vent Cleaning',
  'HVAC Services',
  'Chimney Cleaning',
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];
export type IndividualService = (typeof INDIVIDUAL_SERVICES)[number];
