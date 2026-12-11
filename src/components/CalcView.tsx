import ReportCsv from '@/components/ReportCsv';
import { type ReactNode, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Calculator, Users } from 'lucide-react';
import Field from '@/components/Field';
import { fieldValue } from '@/lib/fieldValue';
import CopyLink from '@/components/CopyLink';
import ResearchSection from '@/components/ResearchSection';
import { offerPages } from '@/lib/offerPages';
import { trackTool } from '@/lib/toolAnalytics';
import { defaultValues, money, periodLabel, type CalcDef, type FieldDef } from '@/lib/calculators';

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
const reportDollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 0 });

function formatReportInput(kind: FieldDef['kind'], value: number) {
  if (kind === 'money') return reportDollars.format(value);
  const number = reportNumber.format(value);
  if (kind === 'pct') return number + '%';
  return kind === 'x' ? number + '×' : number;
}

export default function CalcView({ calc, shareUrl, moreCalculators }: CalcViewProps) {
  const [values, setValues] = useState<Record<string, number>>(() => defaultValues(calc));
  const result = useMemo(() => calc.compute(values), [calc, values]);
  const period = result.period ?? 'month';
  const page = offerPages[calc.id];
  const example = calc.fields.every((field) => values[field.id] === field.value);

  const onChange = (id: string, raw: string) => {
    const field = calc.fields.find((item) => item.id === id);
    if (!field) return;
    const next = fieldValue(field, raw);
    setValues((current) => current[id] === next ? current : { ...current, [id]: next });
  };

  return (
    <div className="ea-offer-page">
      <a className="ea-back-link" href="#start"><ArrowLeft size={16} aria-hidden="true" /> Back to directory</a>

      {moreCalculators}

      <header className="ea-offer-hero">
        <div>
          <h1>{calc.name}</h1>
          <p className="ea-offer-problem">{page?.problem ?? calc.intro}</p>
          <button type="button" className="ea-primary mt-5" onClick={() => jump('offer-calculator')}>
            Use the free calculator <ArrowDown size={17} aria-hidden="true" />
          </button>
        </div>
        {page && <section className="ea-buyer-fit" aria-labelledby="buyer-fit-heading">
          <Users size={24} aria-hidden="true" />
          <h2 id="buyer-fit-heading">Who it’s for</h2>
          <p>{page.audience}</p>
        </section>}
      </header>

      <section className="ea-offer-calculator" aria-labelledby="offer-calculator">
        <div className="ea-offer-calculator-intro">
          <h2 tabIndex={-1} id="offer-calculator"><Calculator size={23} aria-hidden="true" /> {calc.title}</h2>
          <p>{calc.intro}</p>
        </div>
        <div className="ea-offer-workspace">
          <section aria-labelledby="inputs-heading" className="ea-offer-inputs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id="inputs-heading">Your numbers</h3>
              {!example && <button className="text-sm font-semibold text-teal-900 underline" type="button"
                onClick={() => setValues(defaultValues(calc))}>Reset to example</button>}
            </div>
            <p className="mb-4 mt-1 text-sm text-slate-600">Replace the example values with your own. The estimate updates as you go.</p>
            <div className="flex flex-col gap-[18px]">
              {calc.fields.map((field) => <Field key={field.id} field={field} value={values[field.id] ?? field.value} onChange={onChange} />)}
            </div>
            <button type="button" className="ea-secondary mt-4 lg:hidden" onClick={() => jump('offer-results')}>
              See your estimate <ArrowDown size={16} aria-hidden="true" />
            </button>
          </section>

          <aside className="ea-offer-results" aria-labelledby="offer-results">
            <section className="ea-estimate" aria-live="polite">
              <h3 id="offer-results" tabIndex={-1}>{example ? 'Example estimate' : 'Your estimate'}</h3>
              <p>{result.label}</p>
              <div className="ea-estimate-amount">
                <strong>{money(result.month)}</strong>
                <span>{periodLabel(period)}</span>
              </div>
              {period === 'month' && <p className="ea-estimate-period">{money(result.month * 12)} per year at the same rate</p>}
            </section>

            <dl className="ea-estimate-detail" aria-live="polite">
              {result.rows.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p className="ea-estimate-note">{result.note}</p>

            <section className="ea-offer-next" aria-labelledby="offer-next-heading">
              <h3 id="offer-next-heading">Your next step</h3>
              <p>{page?.next ?? calc.cta.text}</p>
              <a href={calc.cta.url} target="_blank" rel="noopener sponsored" className="ea-primary"
                onClick={() => trackTool('offer_clicked', calc.id)}>
                {calc.cta.btn}<ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <p className="ea-referral-note">Referral link. Efficient Ads may earn a commission at no extra cost to you.</p>
              {page?.freeTool && <a className="ea-offer-free" href={'#' + page.freeTool.id}>
                {page.freeTool.label}<ArrowRight size={16} aria-hidden="true" />
              </a>}
            </section>

            <div className="ea-share flex flex-wrap items-center gap-2">
              <ReportCsv name={calc.id + '-estimate'} title={calc.name + ' estimate'}
                promo={[
                  money(result.month) + ' ' + periodLabel(period) + ' · ' + result.label.replace(/ per (month|year)$/i, '').toLowerCase(),
                  period === 'month' ? money(result.month * 12) + ' over a year at the same rate.' : 'See which inputs drive this estimate.',
                ]}
                summary={result.label + ' · ' + money(result.month) + ' ' + periodLabel(period)}
                printHeader={['Section', 'Metric', 'Value']} printRows={[
                  ...calc.fields.map((field) => ['Input', field.label, formatReportInput(field.kind, values[field.id])]),
                  ...(period === 'month' ? [['Result', 'Annualized estimate', money(result.month * 12) + ' per year']] : []),
                  ...result.rows.map(([metric, value]) => ['Result', metric, value]),
                  ...(result.note ? [['Assumptions', 'How this was estimated', result.note]] : []),
                ]} header={['section', 'metric', 'value']} rows={[
                ['report', 'calculator', calc.name],
                ...calc.fields.map((field) => ['input', field.label, String(values[field.id])]),
                ['result', result.label, String(result.month)],
                ['result', 'period', period],
                ...(period === 'month' ? [['result', 'Annualized estimate', String(result.month * 12)]] : []),
                ...result.rows.map(([metric, value]) => ['result', metric, value]),
                ['report', 'assumptions', result.note],
              ]} />
              <CopyLink url={shareUrl} />
            </div>
          </aside>
        </div>
      </section>

      {calc.research && <ResearchSection research={calc.research} name={calc.name} />}
    </div>
  );
}
