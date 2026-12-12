import { qualify, healthcare } from './offerRouting';
import { CALCS, periodLabel, type CalcDef } from './calculators';
import { model } from './scenarios';
import { reviews } from './buyer';
import type { Finding } from './siteReport';
import { TOOLS } from './tools';

function topic(
  id: string,
  title: string,
  question: string,
  impact: string,
  action: string,
  products: string,
  tools: string,
) {
  return {
    id,
    title,
    question,
    impact,
    action,
    products: products.split(' '),
    tools: tools.split(' ').map((t) => 'tool-' + t),
  };
}

// Ordered by workflow, not commission. A match suggests a test, never a purchase.
export const topics = [
  topic(
    'reviews',
    'Local reputation',
    'Do completed jobs go without a consistent review request?',
    'Buyers comparing local listings have less recent evidence of completed work.',
    'Check hours, services, photos and contact details. Ask every eligible customer for honest feedback after completion, with the same link and no incentives. Assign someone to reply weekly.',
    'highlevel boast',
    'overture-leads missed-lead-calculator',
  ),
  topic(
    'field',
    'Estimates and field work',
    'Do quotes go out without a scheduled follow-up?',
    'A priced job can sit unbooked while a customer collects competing estimates.',
    'Review the last 20 estimates. Record an owner, next contact and outcome for each open job. Track bookings per estimate.',
    'quoteiq highlevel',
    'missed-lead-calculator crew-size job-priority site-order',
  ),
  topic(
    'leads',
    'Lead response',
    'Do inquiries go unanswered or reach the wrong person?',
    'Delayed replies can reduce the number of qualified conversations.',
    'Assign each new inquiry to one person. Compare human response time and bookings before and after the change.',
    'highlevel keap',
    'missed-lead-calculator crm lead-studio',
  ),
  topic(
    'clinic',
    'Clinic retention',
    'Is there a gap in repeat visits or membership offers?',
    'Missed repeat visits can reduce revenue from existing customers.',
    'Check public app listings and the clinic’s membership and referral pages. Use only public business information.',
    'dermis',
    'missed-lead-calculator job-priority',
  ),
  topic(
    'ads',
    'Advertising returns',
    'Is it hard to match advertising spend with completed sales?',
    'Overlapping attribution can make an expensive campaign appear profitable.',
    'Reconcile ten paid orders against campaign tags, refunds and recorded conversions.',
    'hyros datafast plai',
    'campaign-tagging product-ad-limits landing-page-check',
  ),
  topic(
    'remarketing',
    'Visitor recovery',
    'Do visitors leave without buying despite steady traffic?',
    'An abandoned visit may represent recoverable demand.',
    'Compare permitted follow-up against a group receiving no additional messages. Count incremental sales only.',
    'hyros-air',
    'landing-page-check campaign-tagging',
  ),
  topic(
    'brand',
    'Brand protection',
    'Have customers reported a possible copycat store?',
    'Confusion can increase support costs and misdirect orders. A similar name alone proves nothing.',
    'Compare reported domains with authorised sellers and known properties. Document confirmed confusion before acting.',
    'redpoints',
    'brand-lookalikes lookalike-comparison fake-shop-warnings domains',
  ),
  topic(
    'web',
    'Search and usability',
    'Are mobile or search problems making a service page hard to use?',
    'A visitor may leave before finding the right offer or finishing a request.',
    'Start with the affected page. Test one phone journey, correct the specific issue and compare completed requests.',
    'babylovegrowth whitepress webglobe',
    'landing-page-check seo-scorecard tech-filter',
  ),
  topic(
    'content',
    'Content production',
    'Does manual posting delay campaigns?',
    'Repetitive publishing can consume time better spent acquiring customers.',
    'Time a week of publishing and measure qualified visits per hour.',
    'metricool pingenerator bundle',
    'vertical-clip powerpoint-builder campaign-tagging',
  ),
  topic(
    'margin',
    'Product profitability',
    'Are discounts, fees or acquisition costs eroding contribution?',
    'Higher order volume can still leave less cash to cover overhead.',
    'Calculate contribution after fees and returns for the five highest-volume products.',
    'dropship wise synder',
    'am-i-profitable product-ad-limits price-stock invoice',
  ),
  topic(
    'ops',
    'Administration',
    'Do recurring front-desk, billing or data entry tasks strain capacity?',
    'Duplicate entry consumes paid time and creates reconciliation work.',
    'Check public vacancies and booking options. Estimate the hours a trained assistant could take over without using customer records.',
    'ataraxis synder flowii flowlu odoo modulario',
    'invoice site-order business-data conversion',
  ),
  topic(
    'stack',
    'Software costs',
    'Are multiple paid tools doing the same job?',
    'Overlapping subscriptions can lock up budget without improving delivery.',
    'Match invoices to active users. Check the cancellation date and pilot the replacement before counting savings.',
    'highlevel systeme getresponse dealify flowlu',
    'tech-filter am-i-profitable',
  ),
  topic(
    'prospects',
    'B2B prospecting',
    'Does the team spend hours qualifying new accounts manually?',
    'Research time reduces time available for conversations with qualified buyers.',
    'Compare 25 target companies against a verified sample. Track accurate matches per hour.',
    'apollo seamless sendburg commissioncrowd',
    'overture-leads tech-filter hiring new-companies contract-wins government funding gleif ownership opportunities',
  ),
  topic(
    'mail',
    'Email and CRM quality',
    'Are duplicate or undeliverable contacts disrupting follow-up?',
    'Unreliable records make it difficult to assign and measure follow-up.',
    'Check permission, delivery and duplicates on a small sample. Verify the actual sending domain with its owner.',
    'lumrid smartlead manyreach sendr',
    'dns email-check lead-list lead-studio normalize matching crm enrichment',
  ),
  topic(
    'data',
    'Data operations',
    'Are outdated or mismatched datasets affecting decisions?',
    'Manual repair and stale records can distort reporting.',
    'Confirm source permissions and update dates. Compare a small sample with a trusted reference.',
    'decodo phantombuster',
    'freshness matching business-data conversion enrichment',
  ),
  topic(
    'partner',
    'Data partnerships',
    'Is there approved material to assess for a possible partnership?',
    'Preparation and licensing costs can exceed the value of an offer.',
    'Confirm written rights and approval before any sharing. Request terms using a description only.',
    'micro1 micro1-video',
    'freshness business-data',
  ),
  topic(
    'loyalty',
    'Repeat business',
    'Are repeat purchases or referrals going unmeasured?',
    'A team may overpay for acquisition while missing repeat demand.',
    'Compare repeat bookings and acquisition costs by source over one buying cycle.',
    'ambassador getresponse keap',
    'crm campaign-tagging am-i-profitable',
  ),
];

export type Fields = Record<string, string>;
export interface Worksheet {
  profile: Fields;
  answers: Fields;
  models: Record<string, Fields>;
  notes: Fields;
  demo: boolean;
}
export const blank = (): Worksheet => ({ profile: {}, answers: {}, models: {}, notes: {}, demo: false });
export function demoSheet(): Worksheet {
  return {
    ...blank(),
    demo: true,
    profile: {
      name: 'Oakline Roofing · fictional example',
      market: 'Roofing in Charlotte',
      segment: 'custom',
      count: '9',
      peers: '7, 186, 212',
      sample: '9',
      replies: '0',
      profile: 'ok',
      price: '297',
    },
    answers: { field: 'gap', reviews: 'gap' },
    models: {
      highlevel: {
        tools: '2',
        toolCost: '60',
        platformCost: '297',
        leads: '100',
        closeRate: '20',
        nurtureLift: '5',
        value: '1500',
        margin: '40',
      },
      quoteiq: {
        calls: '30',
        missed: '10',
        closeCall: '20',
        value: '1500',
        quotes: '20',
        unfollowed: '25',
        closeFollow: '20',
        recovery: '25',
        contribution: '40',
        fees: '100',
      },
    },
  };
}

function whole(s?: string) {
  return s && /^\d+$/.test(s) && Number.isSafeInteger(+s) ? +s : null;
}
export function localReview(
  p: Fields,
  countFromSource?: number,
  replySample?: { total: number; replied: number },
  countSource = 'Supplied figures',
) {
  const invalidCount = !!p.count && whole(p.count) === null;
  const count = invalidCount ? undefined : (whole(p.count) ?? countFromSource);
  const parsed = (p.peers || '').split(',').map((s) => whole(s.trim()));
  const peers = parsed.filter((v): v is number => v !== null).sort((a, b) => a - b);
  const invalidPeers = !!p.peers?.trim() && (peers.length !== parsed.length || peers.length > 5);
  const median =
    peers.length && !invalidPeers
      ? (peers[Math.floor((peers.length - 1) / 2)] + peers[Math.floor(peers.length / 2)]) / 2
      : null;
  const entered = !!(p.sample || p.replies);
  const total = entered ? whole(p.sample) : replySample?.total;
  const replied = entered ? whole(p.replies) : replySample?.replied;
  const invalidReplies = !!(
    entered &&
    (!total || replied == null || replied > total || (count != null && total > count))
  );
  const checks: Finding[] = [];
  function add(
    name: string,
    gap: boolean,
    evidence: string,
    action: string,
    source = 'Entered observations',
  ) {
    checks.push({
      area: 'Local reputation',
      name,
      status: gap ? 'Review' : 'Observed',
      evidence,
      action,
      source,
      owner: 'Customer success',
    });
  }
  if (count != null && median !== null)
    add(
      'Local review comparison',
      count < median,
      count + ' reviews versus a peer median of ' + median + ' (' + peers.join(', ') + ').',
      'Compare the same service and area. Request honest feedback consistently from all eligible customers. Review volume alone does not determine bookings.',
      whole(p.count) === null ? countSource : 'Entered observations',
    );
  if (!invalidReplies && total && replied != null)
    add(
      'Review replies',
      replied < total,
      replied + ' replies across ' + total + ' reviews checked.',
      'Start with unanswered reviews. Write individual replies without disclosing customer details. Review new feedback weekly.',
      entered ? 'Entered observations' : 'Uploaded review sample',
    );
  if (p.profile)
    add(
      'Business listing',
      p.profile === 'gap',
      p.profile === 'gap'
        ? 'Profile details or photos were flagged as incomplete.'
        : 'Profile details and photos were marked current.',
      'Confirm service area, hours, phone, website and recent work photos on the public listing.',
    );
  const gaps = checks.filter((c) => c.status === 'Review').length;
  return {
    checks,
    invalidCount,
    invalidPeers,
    invalidReplies,
    median,
    count,
    score: checks.length === 3 ? Math.round(((3 - gaps) * 100) / 3) : null,
    gaps,
  };
}

const signals: Record<string, string> = {
  'Local reputation': 'reviews',
  'Google reviews': 'reviews',
  'Brand protection': 'brand',
  'Email trust': 'mail',
  SEO: 'web',
  Accessibility: 'web',
  Performance: 'web',
  Speed: 'web',
  'Page scores': 'web',
  Conversion: 'web',
  'Buyer confidence': 'web',
};
export function auditPlan(sheet: Worksheet, findings: Finding[]) {
  const route = qualify(sheet.profile, findings);
  return topics.flatMap((t) => {
    const fit = route(t.id, t.products);
    const answer = sheet.answers[t.id];
    const signal = findings.find(
      (f) =>
        ['Fix', 'Review'].includes(f.status) &&
        (signals[f.area] === t.id ||
          (f.name === 'Unanswered inquiries' && t.id === 'leads') ||
          (f.name === 'Contribution after marketing' && t.id === 'margin')),
    );
    if (answer === 'skip' || (!signal && !fit.trigger && answer !== 'gap')) return [];
    return [
      {
        ...t,
        ...fit,
        publicOnly: healthcare(sheet.profile.segment),
        reason: signal ? signal.name + ' · ' + signal.evidence : fit.trigger || t.question + ' Yes.',
        source: signal?.source ?? (fit.trigger ? 'Business profile' : 'Owner checklist'),
      },
    ];
  });
}

export function estimate(c: CalcDef, fields: Fields) {
  const values: Record<string, number> = {};
  for (const f of c.fields) {
    const raw = fields[f.id];
    if (!raw?.trim() || !Number.isFinite(+raw) || +raw < f.min || +raw > f.max) return null;
    values[f.id] = +raw;
  }
  const money = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n);
  const result = c.compute(values, money);
  const format = (kind: string, n: number) =>
    kind === 'money' ? money(n) : String(n) + (kind === 'pct' ? '%' : kind === 'x' ? '×' : '');
  const inputs = c.fields.map((f) => [f.label, format(f.kind, values[f.id])]);
  const cases = ['Conservative', 'Your inputs', 'Optimistic'].map((label, i) => {
    const scenario = model(c, values, i);
    return [
      label +
        ' · ' +
        scenario.driver.label +
        ' ' +
        format(scenario.driver.kind, scenario.values[scenario.driver.id]),
      money(c.compute(scenario.values).month),
    ];
  });
  const net = result.rows.find(([k]) => k.startsWith('Net change ('))?.[1] ?? money(result.month);
  return {
    net: net + ' ' + periodLabel(result.period),
    name: c.name,
    id: c.id,
    label: result.label,
    amount: money(result.month) + ' ' + periodLabel(result.period),
    inputs,
    cases,
    rows: result.rows,
    formula: reviews[c.id].formula,
    note: result.note,
  };
}

export function auditOutputs(sheet: Worksheet) {
  const estimates = CALCS.flatMap((c) => {
    const fields = sheet.models[c.id];
    const result = fields && estimate(c, fields);
    return result ? [result] : [];
  });
  const notes = healthcare(sheet.profile.segment)
    ? []
    : TOOLS.filter((t) => sheet.notes[t.id]?.trim()).map((t) => ({
        name: t.name,
        id: t.id,
        text: sheet.notes[t.id].trim(),
      }));
  if (['custom', 'trade'].includes(sheet.profile.segment))
    estimates.sort((a, b) => Number(b.id === 'quoteiq') - Number(a.id === 'quoteiq'));
  return { estimates, notes };
}
