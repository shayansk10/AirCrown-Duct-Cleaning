export type ServiceIconKey = 'wind' | 'fan' | 'gauge' | 'flame';

export interface ServiceItem {
  number: string;
  id: string;
  title: string;
  serviceType: string;
  description: string;
  videoSrc: string;
  posterSrc: string;
  posterAlt: string;
  videoSide: 'left' | 'right';
  iconKey: ServiceIconKey;
  /** Proposed service inclusions — confirm final scope with the business owner before publishing. */
  included: string[];
  /** Proposed key benefits — avoid guaranteed outcomes or unconfirmed service claims. */
  benefits: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    id: 'air-duct-cleaning',
    title: 'Air Duct Cleaning',
    serviceType: 'Residential Air Duct Cleaning',
    description:
      'Professional residential air duct cleaning to remove accumulated dust, dirt, and debris from your air ducts and support cleaner indoor airflow.',
    videoSrc: '/assets/optimized/service-air-duct.mp4',
    posterSrc: '/assets/optimized/service-poster-air-duct.webp',
    posterAlt:
      'Professional residential air duct cleaning service removing dust and debris inside ductwork',
    videoSide: 'left',
    iconKey: 'wind',
    included: [
      'Initial air duct inspection.',
      'Supply and return duct cleaning.',
      'Accumulated dust, dirt, and debris removal.',
      'Accessible air vent and register cleaning.',
      'Professional duct cleaning equipment.',
      'Post-cleaning inspection.',
    ],
    benefits: [
      'Helps reduce accumulated dust inside ductwork.',
      'Supports cleaner indoor airflow.',
      'Helps maintain a cleaner ventilation system.',
      'Supports proper airflow throughout the home.',
    ],
  },
  {
    number: '02',
    id: 'dryer-vent-cleaning',
    title: 'Dryer Vent Cleaning',
    serviceType: 'Professional Dryer Vent Cleaning',
    description:
      'Professional dryer vent cleaning to remove trapped lint and debris, improve dryer airflow, and help reduce lint-related fire risks.',
    videoSrc: '/assets/optimized/service-dryer-vent.mp4',
    posterSrc: '/assets/optimized/service-poster-dryer-vent.webp',
    posterAlt:
      'Professional dryer vent cleaning brush clearing trapped lint inside a household vent pipe',
    videoSide: 'right',
    iconKey: 'fan',
    included: [
      'Initial dryer vent inspection.',
      'Accessible dryer exhaust duct cleaning.',
      'Lint and debris removal.',
      'Accessible exterior vent opening cleaning.',
      'Airflow and blockage assessment.',
      'Post-cleaning inspection.',
    ],
    benefits: [
      'Helps reduce fire risks associated with lint buildup.',
      'Supports proper dryer airflow.',
      'May help reduce excessive drying times caused by blockages.',
      'Helps maintain dryer performance.',
    ],
  },
  {
    number: '03',
    id: 'hvac-services',
    title: 'HVAC Services',
    serviceType: 'Residential HVAC Services',
    description:
      'Professional HVAC services designed to support efficient system performance and year-round home comfort.',
    videoSrc: '/assets/optimized/service-hvac.mp4',
    posterSrc: '/assets/optimized/service-poster-hvac.webp',
    posterAlt:
      'Professional HVAC system maintenance and home ventilation inspection demonstration',
    videoSide: 'left',
    iconKey: 'gauge',
    included: [
      'Initial HVAC system assessment.',
      'Accessible component inspection.',
      'Air filter condition check.',
      'Airflow assessment.',
      'Identification of visible dust and debris buildup.',
      'Maintenance recommendations.',
    ],
    benefits: [
      'Supports proper HVAC airflow.',
      'Helps identify potential maintenance requirements.',
      'Supports indoor comfort.',
      'Helps maintain system performance.',
    ],
  },
  {
    number: '04',
    id: 'chimney-cleaning',
    title: 'Chimney Cleaning',
    serviceType: 'Residential Chimney Cleaning',
    description:
      'Professional chimney cleaning to remove accumulated soot and creosote and help maintain a cleaner, safer fireplace.',
    videoSrc: '/assets/optimized/service-chimney.mp4',
    posterSrc: '/assets/optimized/service-poster-chimney.webp',
    posterAlt:
      'Professional residential chimney cleaning removing soot and creosote buildup',
    videoSide: 'right',
    iconKey: 'flame',
    included: [
      'Initial accessible chimney inspection.',
      'Accessible flue cleaning.',
      'Soot and creosote buildup removal where applicable.',
      'Accessible fireplace area cleaning.',
      'Debris collection and cleanup.',
      'Post-cleaning visual inspection.',
    ],
    benefits: [
      'Helps reduce combustible buildup.',
      'Supports proper chimney ventilation.',
      'Helps maintain a cleaner fireplace system.',
      'Helps identify visible maintenance concerns.',
    ],
  },
];
