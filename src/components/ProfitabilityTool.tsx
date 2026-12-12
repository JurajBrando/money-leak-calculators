import { trackTool } from '@/lib/toolAnalytics';
import ReportCsv from '@/components/ReportCsv';
import { useState, type FormEvent } from 'react';
import { buttonClass, inputClass } from './LeadMagnetTool';

const money = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const units = new Intl.NumberFormat();
const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 2 });
const cents = (value: string) => Math.round(+value * 100);

const initial = {
  price: '', quantity: '', direct: '', otherVariable: '0', fixed: '', interest: '0', tax: '0',
  investment: '', proceeds: '',
};
type Inputs = typeof initial;

const fields: { key: keyof Inputs; label: string }[] = [
  { key: 'price', label: 'Selling price per unit' },
  { key: 'quantity', label: 'Quantity sold' },
  { key: 'direct', label: 'Direct cost per unit (COGS)' },
  { key: 'fixed', label: 'Fixed operating costs' },
];
const additional: typeof fields = [
  { key: 'otherVariable', label: 'Other variable expense per unit' },
  { key: 'interest', label: 'Interest expense' },
  { key: 'tax', label: 'Income tax expense' },
];

function calculate(inputs: Inputs) {
  const sold = +inputs.quantity;
  const price = cents(inputs.price);
  const cogsPerUnit = cents(inputs.direct);
  const variable = cogsPerUnit + cents(inputs.otherVariable);
  const fixed = cents(inputs.fixed);
  const revenue = price * sold;
  const cogs = cogsPerUnit * sold;
  const costs = fixed + variable * sold;
  const gross = revenue - cogs;
  const net = revenue - costs - cents(inputs.interest) - cents(inputs.tax);
  const margin = (part: number, base: number) => base > 0 ? percent.format(part / base) : 'Unavailable';
  const unitContribution = price - variable;
  const breakEven = unitContribution > 0 ? units.format(Math.ceil(fixed / unitContribution))
    : fixed === 0 && unitContribution === 0 ? '0' : 'No break-even at this unit margin';
  return {
    message: net > 0 ? 'You’re profitable for this period.' : net < 0 ? 'You’re operating at a net loss for this period.' : 'You’re breaking even for this period.',
    rows: [
      ['Total revenue', money.format(revenue / 100)],
      ['Cost of goods sold', money.format(cogs / 100)],
      ['Total operating costs', money.format(costs / 100)],
      ['Gross profit', money.format(gross / 100)],
      ['Net profit', money.format(net / 100)],
      ['Gross profit margin', margin(gross, revenue)],
      ['Net profit margin', margin(net, revenue)],
      ['Markup on cost of goods sold', margin(gross, cogs)],
      ['Operating break-even units', breakEven],
    ],
  };
}

export default function ProfitabilityTool() {
  const [values, setValues] = useState(initial);
  const [result, setResult] = useState<ReturnType<typeof calculate>>();
  const [roi, setRoi] = useState<string>();
  const change = (key: keyof Inputs, value: string) => {
    setValues({ ...values, [key]: value });
    if (key === 'investment' || key === 'proceeds') setRoi(undefined);
    else setResult(undefined);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setResult(calculate(values));
    trackTool('tool_completed');
  };
  const input = ({ key, label }: typeof fields[number], min = 0, required = true) => (
    <label key={key} className="grid gap-1">
      {label}
      <input className={inputClass} required={required} type="number" min={min} max={key === 'quantity' ? 100000 : 100000000}
        step={key === 'quantity' ? '1' : '0.01'} value={values[key]} onChange={(event) => change(key, event.target.value)} />
    </label>
  );

  return (
    <article className="mt-6 max-w-3xl">
      <header className="mb-5">
        <h2 className="text-2xl font-bold text-slate-950">Am I profitable?</h2>
        <p className="mt-2 text-slate-600">Check your profit, margins, markup, and break-even sales for one product or service. Use one currency and the same period for sales and expenses.</p>
      </header>
      <form className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5" onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-2">{fields.map((field) => input(field))}</div>
        <details>
          <summary className="cursor-pointer font-semibold text-teal-900">Other expenses, interest, and taxes</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">{additional.map((field) => input(field, 0, false))}</div>
        </details>
        <p className="text-sm text-slate-600">Count each expense once. Direct unit costs go in COGS. Put other unit expenses and fixed overhead in their own fields. Interest and income taxes affect net profit.</p>
        <div><button className={buttonClass}>Calculate profitability</button></div>
      </form>
      {result && (
        <section className="mt-4 rounded-lg border border-slate-200 bg-white p-5">
          <h3 role="status" className="mb-2 text-lg font-bold">{result.message}</h3>
          <dl className="divide-y divide-slate-200">{result.rows.map(([label, value]) => (
            <div className="flex items-start justify-between gap-4 py-2" key={label}>
              <dt>{label}</dt><dd className="text-right font-semibold tabular-nums">{value}</dd>
            </div>
          ))}</dl>
          <div className="mt-3"><ReportCsv name="profitability-report" promo={[result.message, result.rows.find(([label]) => label === 'Net profit')?.join(' · ') ?? 'See what remains after costs, interest and taxes.']} rows={[
            ...[...fields, ...additional].map(({ key, label }) => [label, values[key] || '0']),
            ['Status', result.message], ...result.rows,
          ]} /></div>
          <p className="mt-2 text-sm text-slate-600">Operating break-even rounds up to whole units and excludes interest and income taxes. Total operating costs include COGS.</p>
        </section>
      )}
      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-bold">Return on investment</h3>
        <p className="mt-2 text-sm text-slate-600">Enter the investment cost and the total amount it returned before subtracting that cost.</p>
        <form className="mt-3 grid gap-3" onSubmit={(event) => {
          event.preventDefault();
          const cost = cents(values.investment);
          setRoi(percent.format((cents(values.proceeds) - cost) / cost));
          trackTool('tool_completed', 'investment-return');
        }}>
          <div className="grid gap-3 sm:grid-cols-2">
            {input({ key: 'investment', label: 'Investment cost' }, 0.01)}
            {input({ key: 'proceeds', label: 'Total investment proceeds' })}
          </div>
          <div><button className={buttonClass}>Calculate ROI</button></div>
        </form>
        {roi && <div className="mt-3 grid gap-2 rounded-md bg-teal-50 p-3">
          <p role="status" className="font-semibold">ROI is {roi}.</p>
          <div><ReportCsv name="investment-return" promo={[roi + ' return on your investment.', 'See how your proceeds compare with the upfront cost.']} label="Download ROI CSV" rows={[
            ['Investment cost', values.investment], ['Total investment proceeds', values.proceeds], ['ROI', roi],
          ]} /></div>
        </div>}
      </section>
      <p className="mt-4 text-sm text-slate-600">No signup. Your numbers stay in this browser.</p>
    </article>
  );
}
