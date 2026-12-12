import type { Finding } from './siteReport';

export const segments = {
  trade: 'Home services · measured jobs',
  custom: 'Home services · custom estimates or inspections',
  aesthetic: 'Aesthetic clinic or med spa',
  medical: 'US healthcare · therapy, psychiatry or medical practice',
  advertiser: 'Store, SaaS, agency, education or B2B advertiser',
  business: 'Other growing US business',
};
export type Segment = keyof typeof segments;
export const healthcare = (segment: string) => segment === 'medical' || segment === 'aesthetic';
type Signal = { key: string; label: string; choices: Record<string, string> };
const service: Signal[] = [
  {
    key: 'fieldStack',
    label: 'Job management',
    choices: {
      gap: 'No instant quotes or review automation',
      covered: 'QuoteIQ, Jobber, Housecall Pro or ServiceTitan in place',
    },
  },
];
const staff: Signal[] = [
  {
    key: 'staffing',
    label: 'Public staffing evidence',
    choices: {
      gap: 'Open front-desk or billing role, unanswered calls or booking friction',
      covered: 'Existing team covers this work',
    },
  },
];
export const evidence: Record<Segment, Signal[]> = {
  trade: service,
  custom: service,
  medical: staff,
  business: staff,
  aesthetic: [
    {
      key: 'retention',
      label: 'Patient retention',
      choices: {
        gap: 'Established clinic without an app or loyalty programme',
        covered: 'Existing patient app or equivalent programme',
      },
    },
  ],
  advertiser: [
    {
      key: 'tracking',
      label: 'Attribution evidence',
      choices: {
        pixel: 'Active paid ads and pixel-only measurement',
        hyros: 'HYROS Tracking in use',
        covered: 'Triple Whale, Northbeam or Wicked Reports in use',
      },
    },
    {
      key: 'abandonment',
      label: 'Visitor follow-up',
      choices: {
        gap: 'Traffic and abandonment confirmed, only basic flows',
        covered: 'Visitor ID or AI chat in place',
      },
    },
    {
      key: 'permission',
      label: 'Vendor and market review',
      choices: {
        approved: 'Vendor eligibility and channel permissions confirmed',
        hold: 'EU or UK review pending, or permission missing',
      },
    },
  ],
};
type Fields = Record<string, string>;
export function qualify(p: Fields, findings: Finding[]) {
  const segment = p.segment;
  const stack = findings
    .filter((f) => f.area === 'Technology' && f.status === 'Observed')
    .map((f) => f.evidence)
    .join(', ');
  const home = segment === 'trade' || segment === 'custom';
  const staffed = segment === 'medical' || segment === 'business';
  const tracked = p.tracking === 'hyros' || /\bhyros\b/i.test(stack);
  const measured =
    tracked || p.tracking === 'covered' || /triple whale|northbeam|wicked reports/i.test(stack);
  const crm = p.fieldStack === 'covered' || /jobber|housecall pro|servicetitan|quoteiq/i.test(stack);
  const automated = p.abandonment === 'covered' || /hyros air|visitor id|ai chat/i.test(stack);
  const permitted = p.permission === 'approved';
  function route(id: string, products: string[]) {
    const base = products.filter((x) => !['dermis', 'ataraxis', 'hyros', 'hyros-air'].includes(x));
    const result = (ids: string[], note = '', trigger = '') => ({ products: ids, fit: note, trigger });
    if (home && ['field', 'reviews', 'leads'].includes(id)) {
      const gap =
        id === 'field' && p.fieldStack === 'gap' ? 'Missing instant quoting or review automation.' : '';
      return crm
        ? result(
            [],
            'Check review requests, replies and missed calls in the existing field-service CRM first.',
            gap,
          )
        : result(
            ['quoteiq'],
            segment === 'trade'
              ? 'Test a measured job with self-quoting, then check missed calls and review replies.'
              : 'Keep a site visit for custom estimates. Test review requests, replies and missed calls first.',
            gap,
          );
    }
    if (id === 'field' && segment) return result([]);
    if (home && id === 'stack') return result(base.filter((x) => x !== 'highlevel'));
    if (healthcare(segment) && ['leads', 'reviews'].includes(id))
      return result(
        [],
        'Use public business information only. Keep replies general and never acknowledge a patient relationship.',
      );
    if (id === 'clinic' || (id === 'loyalty' && segment === 'aesthetic')) {
      if (segment !== 'aesthetic')
        return result([], 'Confirm the clinic type and existing retention programme first.');
      if (p.retention === 'covered')
        return result([], 'Review the existing app and membership programme first.');
      return result(
        p.retention === 'gap' ? ['dermis'] : [],
        'Check public app stores and the clinic website. Offer a free app preview only for an established clinic with a gap.',
        id === 'clinic' && p.retention === 'gap'
          ? 'Established clinic without an app or loyalty programme.'
          : '',
      );
    }
    if (id === 'ops' && staffed) {
      if (p.staffing === 'covered') return result([], 'Check the current team’s capacity before hiring.');
      return result(
        p.staffing === 'gap' ? ['ataraxis'] : [],
        'Verify a recurring administrative workload and hours before proposing staffing. Public signals alone cannot establish staffing capacity.',
        p.staffing === 'gap' ? 'A public hiring or service signal merits a capacity check.' : '',
      );
    }
    if (id === 'ads') {
      if (measured)
        return result(
          [],
          'Attribution software is already indicated. Check its configuration and assess visitor recovery separately.',
        );
      if (segment !== 'advertiser' || p.tracking !== 'pixel')
        return result(
          base,
          'Confirm active paid campaigns and the attribution setup before recommending tracking.',
        );
      return result(
        permitted ? ['hyros'] : [],
        permitted
          ? 'Request a demo and reconcile actual orders before changing spend.'
          : 'Hold tracking outreach until vendor eligibility and permissions are confirmed.',
        'Active paid advertising with pixel-only measurement.',
      );
    }
    if (id === 'remarketing') {
      if (automated)
        return result([], 'Test the current visitor identification or chat service before adding another.');
      const gap = segment === 'advertiser' && p.abandonment === 'gap';
      const message = !permitted
        ? 'Hold outreach pending vendor and market review for visitor identification, email and SMS.'
        : tracked
          ? 'Tracking is present. Test incremental orders against a holdout group.'
          : 'Confirm whether AIR is available without a Tracking subscription before proposing it.';
      return result(
        gap && permitted && (tracked || p.tracking !== 'pixel') ? ['hyros-air'] : [],
        gap && !tracked && p.tracking === 'pixel' ? 'Assess tracking first. ' + message : message,
        gap ? 'Traffic and abandonment confirmed with only basic follow-up.' : '',
      );
    }
    return result(base);
  }
  return route;
}
