import { withReturn } from '../scenarios';
import { originalCalcs } from './originalCalcs';
import { newCalcs } from './newCalcs';
import { saveCalcs } from './saveCalcs';
import { RESEARCH } from './research';
import type { CalcDef } from './types';

export * from './types';

const CATEGORY_PRIORITY = [
  'Recommended Software',
  'Save Money',
  'Get More Customers',
  'Save Time',
];

const priority = (category: string) => {
  const i = CATEGORY_PRIORITY.indexOf(category);
  return i === -1 ? CATEGORY_PRIORITY.length : i;
};

export const CALCS: CalcDef[] = [
  ...saveCalcs,
  ...originalCalcs,
  ...newCalcs,
]
  .map((c) => ({
    ...withReturn(c),
    research: RESEARCH[c.id],
  }))
  .sort((a, b) => priority(a.category) - priority(b.category));

export interface Category {
  label: string;
  calcs: CalcDef[];
}

const order: string[] = [];
const byCategory = new Map<string, CalcDef[]>();
for (const c of CALCS) {
  if (!byCategory.has(c.category)) {
    byCategory.set(c.category, []);
    order.push(c.category);
  }
  byCategory.get(c.category)!.push(c);
}

export const CATEGORIES: Category[] = order.map((label) => ({
  label,
  calcs: byCategory.get(label)!,
}));

export const getCalc = (id: string): CalcDef | undefined =>
  CALCS.find((c) => c.id === id);

export const getCategory = (id: string): Category | undefined =>
  CATEGORIES.find((cat) => cat.calcs.some((c) => c.id === id));
