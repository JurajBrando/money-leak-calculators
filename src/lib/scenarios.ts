import { clamp, defaultValues, numFmt, type CalcDef, type FieldDef } from './calculators/types';
import { reviews } from './buyer';

const revenue = new Set([
  'quoteiq',
  'dermis',
  'hyros-air',
  'babylovegrowth',
  'keap',
  'smartlead',
  'sendr',
  'commissioncrowd',
  'pingenerator',
]);
const uncertain = new Set([
  'hyros',
  'quoteiq',
  'dermis',
  'hyros-air',
  'redpoints',
  'synder',
  'datafast',
  'keap',
  'modulario',
  'decodo',
  'flowlu',
  'odoo',
  'bundle',
  'lumrid',
]);

export function withReturn(calc: CalcDef): CalcDef {
  if (calc.id === 'highlevel') return calc;
  const fields: FieldDef[] = [...calc.fields];
  const period = calc.compute(defaultValues(calc)).period ?? 'month';
  const unit = period === 'total' ? 'total' : 'per ' + period;
  if (uncertain.has(calc.id))
    fields.push({
      id: 'recovery',
      kind: 'pct',
      label: 'Share of the opportunity you can recover',
      value: 25,
      min: 0,
      max: 100,
      step: 1,
    });
  if (revenue.has(calc.id))
    fields.push({
      id: 'contribution',
      kind: 'pct',
      label: 'Contribution margin before software and commissions',
      value: 40,
      min: 0,
      max: 100,
      step: 1,
    });
  fields.push({
    id: 'fees',
    kind: 'money',
    label: 'Additional costs (' + unit + ')',
    hint: 'Include your quote, usage and setup allocation only if not already counted above.',
    value: 0,
    min: 0,
    max: 1e9,
    step: 1,
  });
  return {
    ...calc,
    fields,
    compute(v, format) {
      const result = calc.compute(v, format);
      const money = format ?? ((n: number) => '$' + numFmt(n));
      const included = result.includedCost ?? 0;
      const gross = result.month + included;
      const benefit = gross * ((v.recovery ?? 100) / 100) * ((v.contribution ?? 100) / 100);
      const cost =
        included + (v.fees ?? 0) + (calc.id === 'commissioncrowd' ? (gross * v.commission) / 100 : 0);
      const net = benefit - cost;
      // Value remaining after switching includes unrecovered opportunity and all new costs.
      result.comparison = [gross, gross - benefit + cost];
      result.rows.push(
        ['Modelled benefit before costs', money(benefit)],
        ['Benefit needed to break even', money(cost)],
        ['Net change (' + unit + ')', money(net)],
        ['Potential ROI', cost ? numFmt((100 * net) / cost) + '%' : 'Enter a cost'],
      );
      result.note +=
        ' Return uses estimated benefits after any recovery and margin adjustments. Break-even occurs when benefit covers costs. ROI = net change ÷ costs. Time saved has value only if you can use it.';
      return result;
    },
  };
}

export const scenarios = ['Conservative', 'Realistic', 'Optimistic'];
export function model(calc: CalcDef, inputs: Record<string, number>, index: number) {
  const driver = calc.fields.find((f) => f.id === reviews[calc.id].driver)!;
  const scaled = inputs[driver.id] * [0.75, 1, 1.25][index];
  const value =
    index === 1
      ? inputs[driver.id]
      : clamp(
          driver.kind === 'num' && driver.step >= 1 ? Math.round(scaled) : +scaled.toFixed(4),
          driver.min,
          driver.max,
        );
  return { driver, values: { ...inputs, [driver.id]: value } };
}

export function readEstimate(calc: CalcDef, hash: string) {
  const params = new URLSearchParams(hash.startsWith('#estimate=1&') ? hash.slice(1) : '');
  function read(key: string, fallback: number, lo: number, hi: number) {
    const raw = params.get(key);
    return raw && Number.isFinite(+raw) ? clamp(+raw, lo, hi) : fallback;
  }
  const inputs = defaultValues(calc);
  for (const f of calc.fields) inputs[f.id] = read(f.id, f.value, f.min, f.max);
  const code = params.get('currency');
  const currency = code === 'EUR' || code === 'GBP' ? code : 'USD';
  return {
    inputs,
    currency: currency as string,
    index: Math.round(read('scenario', 1, 0, 2)),
    fx: currency === 'USD' ? 1 : read('fx', 1, 0.01, 100),
  };
}
