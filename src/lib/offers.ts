export interface Offer {
  /** Calculator that opens for this offer. */
  id: string;
  brand: string;
  tier?: string;
  /** What the product actually is, in plain words. */
  what: string;
}

export interface Problem {
  id: string;
  headline: string;
  detail: string;
  offers: Offer[];
}

/** The file the offers are matched against. */
export const DATASET = {
  rows: 3937966,
  companies: 500058,
  size: '3.91 GB',
};

export const PROBLEMS: Problem[] = [
  {
    id: 'ads',
    headline: 'Stop wasting money on advertising',
    detail: 'Find out which ads actually bring paying customers.',
    offers: [
      { id: 'hyros', brand: 'HYROS', what: 'ad tracking and attribution' },
      { id: 'hyros-air', brand: 'HYROS AIR', what: 'remarketing' },
    ],
  },
  {
    id: 'staff',
    headline: 'Get help without hiring expensive staff',
    detail: 'Hand over repetitive office work to a virtual assistant.',
    offers: [
      { id: 'ataraxis', brand: 'Ataraxis', what: 'offshore virtual assistants' },
    ],
  },
  {
    id: 'jobs',
    headline: 'Stop losing jobs and customer calls',
    detail: 'Manage quotes, appointments, invoices and follow-ups.',
    offers: [
      { id: 'quoteiq', brand: 'QuoteIQ', tier: 'Pro', what: 'home service CRM' },
      { id: 'quoteiq', brand: 'QuoteIQ', tier: 'Max', what: 'home service CRM' },
    ],
  },
  {
    id: 'brand',
    headline: 'Protect your brand and products',
    detail: 'Fight counterfeit products and unauthorized online sellers.',
    offers: [
      { id: 'redpoints', brand: 'Red Points', what: 'brand protection' },
    ],
  },
  {
    id: 'inquiries',
    headline: 'Turn more inquiries into customers',
    detail: 'Keep customer messages, sales and follow-ups in one place.',
    offers: [
      { id: 'highlevel', brand: 'HighLevel', tier: 'Pro', what: 'agency CRM' },
      { id: 'highlevel', brand: 'HighLevel', tier: 'Unlimited', what: 'agency CRM' },
    ],
  },
  {
    id: 'patients',
    headline: 'Get more patients through your clinic doors',
    detail: 'Respond to inquiries and help convert them into appointments.',
    offers: [
      { id: 'dermis', brand: 'Dermis', what: 'clinic sales engine' },
    ],
  },
  {
    id: 'data',
    headline: 'Find enterprise AI data opportunities',
    detail: 'Explore enterprise data partnerships.',
    offers: [
      { id: 'micro1', brand: 'micro1', what: 'enterprise data partnership' },
      { id: 'micro1-video', brand: 'micro1 Video Data', what: 'work footage data partnership' },
    ],
  },
];

export const OFFERS: Offer[] = PROBLEMS.flatMap((problem) => problem.offers);

export const offerName = (offer: Offer) =>
  offer.tier ? `${offer.brand} ${offer.tier}` : offer.brand;

export const problemFor = (id: string): Problem | undefined =>
  PROBLEMS.find((problem) => problem.offers.some((offer) => offer.id === id));
