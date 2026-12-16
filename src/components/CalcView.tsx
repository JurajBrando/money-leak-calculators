import { Buyer, Mark } from './Buyer';
import { reviews, softwarePath } from '@/lib/buyer';
import { model, scenarios, readEstimate } from '@/lib/scenarios';
import ReportCsv from '@/components/ReportCsv';
import { type ReactNode, useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Calculator, Users } from 'lucide-react';
import Field from '@/components/Field';
import { fieldValue } from '@/lib/fieldValue';
import CopyLink from '@/components/CopyLink';
import ResearchSection from '@/components/ResearchSection';
import { offerPages } from '@/lib/offerPages';
import { trackTool } from '@/lib/toolAnalytics';
import { periodLabel, type CalcDef, type FieldDef } from '@/lib/calculators';
import { toolPath } from '@/lib/tools';

interface CalcViewProps {
  moreCalculators?: ReactNode;
  calc: CalcDef;
  shareUrl: string;
}

function jump(id: string) {
  const section = document.getElementById(id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ block: 'start' });
}

const reportNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
function formatReportInput(kind: FieldDef['kind'], value: number, money: (n: number) => string) {
  if (kind === 'money') return money(value);
  return reportNumber.format(value) + (kind === 'pct' ? '%' : kind === 'x' ? '×' : '');
}

export default function CalcView({ calc, shareUrl, moreCalculators }: CalcViewProps) {
  const [state, set] = useState(() => readEstimate(calc, typeof window === 'undefined' ? '' : location.hash));
  const { inputs, currency, index, fx } = state;
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const money = (n: number) => formatter.format(n * fx).replace(/\.00$/, '');
  const { values, driver } = model(calc, inputs, index);
  const result = calc.compute(values, money);
  const series = scenarios.map((name, i) => {
    const sample = model(calc, inputs, i).values;
    return { name, amount: calc.compute(sample).month, assumption: sample[driver.id] };
  });
  const params = new URLSearchParams({ estimate: '1', currency, fx: String(fx), scenario: String(index) });
  for (const [k, v] of Object.entries(inputs)) params.set(k, String(v));
  const review = reviews[calc.id];
  const assumption = (v: number) => formatReportInput(driver.kind, v, money);
  const scenarioNote =
    scenarios[index] +
    ' · ' +
    driver.label +
    ' ' +
    assumption(values[driver.id]) +
    ' · ' +
    currency +
    ' (' +
    fx +
    ' per USD)';
  const comparison = result.comparison ?? [inputs.tools * inputs.toolCost, inputs.platformCost];
  const period = result.period ?? 'month';
  const page = offerPages[calc.id];
  const example =
    index === 1 && currency === 'USD' && calc.fields.every((field) => values[field.id] === field.value);

  useEffect(() => {
    if (example) return;
    const timer = window.setTimeout(() => trackTool('tool_completed', calc.id), 1000);
    return () => window.clearTimeout(timer);
  }, [calc.id, example, inputs]);

  const onChange = (id: string, raw: string) => {
    const field = calc.fields.find((item) => item.id === id);
    if (!field) return;
    const next = fieldValue(field, field.kind === 'money' ? String(Number(raw) / fx) : raw);
    set({ ...state, inputs: { ...inputs, [id]: next } });
  };

  return (
    <div className="ea-offer-page">
      <a className="ea-back-link" href="/">
        <ArrowLeft size={16} aria-hidden="true" /> Back to directory
      </a>

      <header className="ea-offer-hero">
        <div>
          <h1 className="flex items-center gap-3">
            <Mark calc={calc} />
            {calc.name}
          </h1>
          <p className="ea-offer-problem">{page?.problem ?? calc.intro}</p>
          <button type="button" className="ea-primary mt-5" onClick={() => jump('offer-calculator')}>
            Use the free calculator <ArrowDown size={17} aria-hidden="true" />
          </button>
          <a
            className="ea-secondary mt-5"
            href={calc.cta.url}
            target="_blank"
            rel="noopener sponsored"
            onAuxClick={e => { if (e.button === 1) trackTool('offer_clicked', calc.id); }}
            onClick={() => trackTool('offer_clicked', calc.id)}
          >
            {calc.cta.btn}
            <ArrowUpRight size={16} />
          </a>
          <p className="mt-2 text-xs">Referral link · We may earn a commission at no extra cost to you.</p>
        </div>
        {page && (
          <section className="ea-buyer-fit" aria-labelledby="buyer-fit-heading">
            <Users size={24} aria-hidden="true" />
            <h2 id="buyer-fit-heading">Who it’s for</h2>
            <p>{page.audience}</p>
          </section>
        )}
      </header>

      <Buyer calc={calc} />
      <section className="ea-offer-calculator" aria-labelledby="offer-calculator">
        <div className="ea-offer-calculator-intro">
          <h2 tabIndex={-1} id="offer-calculator">
            <Calculator size={23} aria-hidden="true" /> {calc.title}
          </h2>
          <p>{calc.intro}</p>
        </div>
        <div className="ea-offer-workspace">
          <section aria-labelledby="inputs-heading" className="ea-offer-inputs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id="inputs-heading">Your numbers</h3>
              {!example && (
                <button
                  className="text-sm font-semibold text-teal-900 underline"
                  type="button"
                  onClick={() => set(readEstimate(calc, ''))}
                >
                  Reset to example
                </button>
              )}
            </div>
            <p className="mb-4 mt-1 text-sm text-slate-600">
              Replace the example values with your own. The estimate updates as you go.
            </p>
            <div className="currency">
              <label>
                Currency{' '}
                <select value={currency} onChange={(e) => set({ ...state, currency: e.target.value, fx: 1 })}>
                  {['USD', 'EUR', 'GBP'].map((code) => (
                    <option key={code}>{code}</option>
                  ))}
                </select>
              </label>
              {currency !== 'USD' && (
                <label>
                  {currency} per USD{' '}
                  <input
                    type="number"
                    step="any"
                    min=".01"
                    max="100"
                    key={currency + fx}
                    defaultValue={fx}
                    onBlur={(e) => {
                      const rate = e.target.valueAsNumber;
                      if (rate >= 0.01 && rate <= 100) set({ ...state, fx: rate });
                      else e.target.value = String(fx);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                    }}
                  />
                </label>
              )}
              {currency !== 'USD' && (
                <p>
                  Enter your own exchange rate. The default 1:1 is illustrative. Changing it converts all
                  monetary fields. Vendor prices in $ remain USD.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-[18px]">
              {calc.fields.map((field) => (
                <Field
                  key={field.id}
                  symbol={{ USD: '$', EUR: '€', GBP: '£' }[currency]}
                  field={
                    field.kind === 'money'
                      ? { ...field, min: field.min * fx, max: field.max * fx, step: 0.01 }
                      : field
                  }
                  value={field.kind === 'money' ? +(inputs[field.id] * fx).toFixed(2) : inputs[field.id]}
                  onChange={onChange}
                />
              ))}
            </div>
            {index !== 1 && (
              <p className="mt-4 text-sm" role="status">
                {scenarioNote}. Fields show your baseline.
              </p>
            )}
            <button
              type="button"
              className="ea-secondary mt-4 lg:hidden"
              onClick={() => jump('offer-results')}
            >
              See your estimate <ArrowDown size={16} aria-hidden="true" />
            </button>
          </section>

          <aside className="ea-offer-results" aria-labelledby="offer-results">
            <section className="ea-estimate" aria-live="polite">
              <h3 id="offer-results" tabIndex={-1}>
                {example ? 'Example estimate' : 'Your estimate'}
              </h3>
              <p>{result.label}</p>
              <div className="ea-estimate-amount">
                <strong>{money(result.month)}</strong>
                <span>{periodLabel(period)}</span>
              </div>
              {period === 'month' && (
                <p className="ea-estimate-period">{money(result.month * 12)} per year at the same rate</p>
              )}
            </section>

            <section className="sensitivity">
              <h3>Compare scenarios</h3>
              <p>
                {driver.label} · ±25% from your input, within field limits. Select a bar to apply it. Other
                inputs stay fixed.
              </p>
              {series.map(({ name, amount, assumption: value }, i) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={i === index}
                  onClick={() => set({ ...state, index: i })}
                >
                  <span>
                    {name} · {assumption(value)}
                  </span>
                  <b>{money(amount)}</b>
                  <span className="track">
                    <i
                      style={{
                        width:
                          (100 * Math.abs(amount)) /
                            Math.max(0.01, ...series.map((s) => Math.abs(s.amount))) +
                          '%',
                        background: amount < 0 ? '#ab452d' : undefined,
                      }}
                    />
                  </span>
                </button>
              ))}
              <p>Bar length shows magnitude. Negative amounts show losses.</p>
              <div className="mt-4">
                <b>{result.comparison ? 'Cost or opportunity remaining' : 'Monthly subscriptions'}</b>
                {result.comparison && (
                  <p>
                    After = original opportunity − modelled benefit + costs. Includes any unrecovered value.
                  </p>
                )}
                {comparison.map((cost, i) => (
                  <div key={i} className="mt-2">
                    {i ? 'After' : 'Before'} · {money(cost)}
                    <span className="track">
                      <i style={{ width: (100 * cost) / Math.max(1, ...comparison) + '%' }} />
                    </span>
                  </div>
                ))}
              </div>
            </section>
            <dl className="ea-estimate-detail" aria-live="polite">
              {result.rows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="ea-estimate-note">
              <b>Formula and assumptions</b>
              <p>{review.formula}</p>
              <p>{result.note}</p>
            </div>

            <section className="ea-offer-next" aria-labelledby="offer-next-heading">
              <h3 id="offer-next-heading">Your next step</h3>
              <p>{page?.next ?? calc.cta.text}</p>
              <a
                href={calc.cta.url}
                target="_blank"
                rel="noopener sponsored"
                className="ea-primary"
                onAuxClick={e => { if (e.button === 1) trackTool('offer_clicked', calc.id); }}
            onClick={() => trackTool('offer_clicked', calc.id)}
              >
                {calc.cta.btn}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <p className="ea-referral-note">
                Referral link. Efficient Ads may earn a commission at no extra cost to you.
              </p>
              {page?.freeTool && (
                <a className="ea-offer-free" href={toolPath(page.freeTool.id)}>
                  {page.freeTool.label}
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              )}
            </section>

            <div className="ea-share flex flex-wrap items-center gap-2">
              <ReportCsv
                spec={{id:calc.id,kind:'calculator',hook:calc.title,description:calc.intro,inputLabels:calc.fields.map(f=>f.label),resultLabel:example ? 'EXAMPLE ESTIMATE' : 'YOUR ESTIMATE',path:softwarePath(calc.id)}}
                name={calc.id + '-estimate'}
                question={calc.title}
                inputs={calc.id === 'highlevel' ? [values.tools + ' tools at ' + money(values.toolCost) + ' each', money(values.platformCost) + ' platform fee'] : calc.fields.slice(0, 2).map(field => field.label + ' · ' + formatReportInput(field.kind, values[field.id], money))}
                title={calc.name + ' estimate'}
                promo={[
                  money(result.month) +
                    ' ' +
                    periodLabel(period) +
                    ' · ' +
                    result.label.replace(/ per (month|year)$/i, '').toLowerCase(),
                  period === 'month'
                    ? money(result.month * 12) + ' over a year at the same rate.'
                    : 'See which inputs drive this estimate.',
                ]}
                summary={result.label + ' · ' + money(result.month) + ' ' + periodLabel(period)}
                printHeader={['Section', 'Metric', 'Value']}
                printRows={[
                  ['Model', scenarioNote, review.formula],
                  ...calc.fields.map((field) => [
                    'Input',
                    field.label,
                    formatReportInput(field.kind, values[field.id], money),
                  ]),
                  ...(period === 'month'
                    ? [['Result', 'Annualized estimate', money(result.month * 12) + ' per year']]
                    : []),
                  ...result.rows.map(([metric, value]) => ['Result', metric, value]),
                  ...(result.note ? [['Assumptions', 'How this was estimated', result.note]] : []),
                ]}
                header={['section', 'metric', 'value']}
                rows={[
                  ['report', 'calculator', calc.name],
                  ['Model', scenarioNote, review.formula],
                  ...calc.fields.map((field) => [
                    'input',
                    field.label,
                    String(values[field.id] * (field.kind === 'money' ? fx : 1)),
                  ]),
                  ['result', result.label, String(result.month * fx)],
                  ['result', 'period', period],
                  ...(period === 'month'
                    ? [['result', 'Annualized estimate', String(result.month * 12 * fx)]]
                    : []),
                  ...result.rows.map(([metric, value]) => ['result', metric, value]),
                  ['report', 'assumptions', result.note],
                ]}
              />
              <CopyLink url={shareUrl + '#' + params.toString()} />
            </div>
          </aside>
        </div>
      </section>

      {moreCalculators}
      {calc.research && <ResearchSection research={calc.research} name={calc.name} />}
    </div>
  );
}
