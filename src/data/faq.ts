export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'air-duct-frequency',
    question: 'How often should I get my air ducts cleaned?',
    answer:
      'Cleaning needs depend on the condition of your ductwork, dust buildup, pets, and recent renovations. An inspection can help determine whether cleaning is necessary.',
  },
  {
    id: 'dryer-vent-frequency',
    question: 'How often should I clean my dryer vent?',
    answer:
      'Dryer vents should generally be inspected and cleaned at least annually, or more frequently depending on dryer usage and lint buildup.',
  },
  {
    id: 'dryer-vent-signs',
    question: 'What are the signs that my dryer vent needs cleaning?',
    answer:
      'Longer drying times, unusually hot clothes, excessive lint buildup, and reduced airflow may indicate that your dryer vent needs attention.',
  },
  {
    id: 'hvac-services',
    question: 'What HVAC services do you provide?',
    answer:
      'Contact Air Crown with your HVAC requirements so our team can confirm available services and provide an appropriate estimate.',
  },
  {
    id: 'chimney-frequency',
    question: 'How often should my chimney be cleaned?',
    answer:
      'Chimneys should generally be inspected annually and cleaned when necessary based on soot buildup, creosote accumulation, and fireplace usage.',
  },
  {
    id: 'service-duration',
    question: 'How long does a cleaning service take?',
    answer:
      'Service duration depends on the size of your home, the condition of the system, and the specific service requested.',
  },
  {
    id: 'free-estimates',
    question: 'Do you provide free estimates?',
    answer:
      'Yes! Simply provide your ZIP code and the service you need to request a FREE estimate.',
  },
  {
    id: 'schedule-appointment',
    question: 'How can I schedule an appointment?',
    answer:
      'Contact us through our website, provide your service requirements, and let us know your preferred appointment date and time.',
  },
  {
    id: 'be-home',
    question: 'Do I need to be home during the service?',
    answer:
      'Please arrange for an authorized adult to provide access to the required areas and coordinate any service-specific requirements with our team.',
  },
  {
    id: 'multiple-services',
    question: 'Can I book multiple services together?',
    answer:
      'Yes, you can request multiple services together. Contact our team to confirm availability and receive a combined estimate.',
  },
];
