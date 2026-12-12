export type FieldKind = 'money' | 'pct' | 'x' | 'num';

export interface FieldDef {
  id: string;
  label: string;
  hint?: string;
  kind: FieldKind;
  value: number;
  min: number;
  max: number;
  step: number;
}

export interface CalcResult {
  label: string;
  month: number;
  includedCost?: number;
  comparison?: [number, number];
  /** What the headline number measures. Defaults to a monthly figure. */
  period?: 'month' | 'year' | 'total';
  rows: [string, string][];
  note: string;
}

export interface Cta {
  text: string;
  btn: string;
  url: string;
}

export interface ResearchExample {
  title: string;
  detail: string;
}

export interface ResearchReview {
  url?: string;
  quote: string;
  author: string;
}

export interface ResearchVideo {
  title: string;
  url: string;
  channel: string;
  channelUrl: string;
  /** Runtime as shown on YouTube, for example "11:36". */
  length: string;
}

/** Material taken from the vendor's own site, shown under the calculator. */
export interface Research {
  examples?: ResearchExample[];
  useCases?: string[];
  reviews?: ResearchReview[];
  video?: ResearchVideo;
  source: { label: string; url: string };
  note?: string;
}

export interface CalcDef {
  id: string;
  name: string;
  blurb: string;
  category: string;
  title: string;
  intro: string;
  fields: FieldDef[];
  compute: (v: Record<string, number>, format?: typeof money) => CalcResult;
  cta: Cta;
  research?: Research;
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const int = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

export const money = (n: number) => usd.format(Math.round(n));
export const numFmt = (n: number) => int.format(n);

export const periodLabel = (period: CalcResult['period']) => {
  if (period === 'year') return 'per year';
  if (period === 'total') return 'one-time total';
  return 'per month';
};
export const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));
export const pct = (n: number) => n / 100;

export const defaultValues = (c: CalcDef): Record<string, number> =>
  Object.fromEntries(c.fields.map((f) => [f.id, f.value]));
