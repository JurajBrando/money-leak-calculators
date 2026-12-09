import { useEffect, useMemo, useState } from 'react';
import Field from '@/components/Field';
import { fieldValue } from '@/lib/fieldValue';
import CopyLink from '@/components/CopyLink';
import ResearchSection from '@/components/ResearchSection';
import {
  defaultValues,
  money,
  periodLabel,
  type CalcDef,
} from '@/lib/calculators';

interface CalcViewProps {
  calc: CalcDef;
  shareUrl: string;
  categoryLabel: string;
}

export default function CalcView({
  calc,
  shareUrl,
  categoryLabel,
}: CalcViewProps) {
  const [values, setValues] = useState<Record<string, number>>(() =>
    defaultValues(calc),
  );

  useEffect(() => {
    setValues(defaultValues(calc));
  }, [calc]);

  const onChange = (id: string, raw: string) => {
    const field = calc.fields.find((f) => f.id === id);
    if (!field) return;
    const next = fieldValue(field, raw);
    setValues((v) => (v[id] === next ? v : { ...v, [id]: next }));
  };

  const result = useMemo(() => calc.compute(values), [calc, values]);
  const period = result.period ?? 'month';

  return (
    <div key={calc.id} className="flex flex-col gap-6 animate-rise">
      <header className="max-w-[62ch]">
        <p className="m-0 mb-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
          {categoryLabel} &middot; Free calculator
        </p>
        <h2 className="text-balance text-[clamp(1.5rem,4.2vw,2.1rem)] font-semibold leading-[1.15] text-slate-900">
          {calc.title}
        </h2>
        <p className="mt-2 text-[1rem] leading-relaxed text-slate-600">
          {calc.intro}
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <section
          aria-labelledby="inputs-heading"
          className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3
            id="inputs-heading"
            className="text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500"
          >
            1. Enter your numbers
          </h3>
          <p className="mb-4 mt-1 text-[0.85rem] text-slate-500">
            Change the example numbers to match your business. Your estimate updates automatically.
          </p>
          <div className="flex flex-col gap-[18px]">
            {calc.fields.map((field) => (
              <Field
                key={field.id}
                field={field}
                value={values[field.id] ?? field.value}
                onChange={onChange}
              />
            ))}
          </div>
        </section>

        <aside
          aria-live="polite"
          className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-4"
        >
          <div className="rounded-md bg-red-50 p-4">
            <p className="mb-1 text-sm font-semibold text-slate-700">2. Your estimated result</p><p className="m-0 text-base text-slate-700">{result.label}</p>
            <p className="my-1 flex flex-wrap items-baseline gap-x-2">
              <span className="break-words font-mono text-[clamp(2rem,8vw,2.7rem)] font-semibold leading-[1.1] text-red-800 tabular-nums">
                {money(result.month)}
              </span>
              <span className="font-mono text-[0.8rem] font-medium uppercase tracking-[0.06em] text-red-800/75">
                {periodLabel(period)}
              </span>
            </p>
            <p className="m-0 text-[0.92rem] text-slate-700">
              {period === 'month' ? (
                <>
                  That is{' '}
                  <b className="font-mono tabular-nums">
                    {money(result.month * 12)}
                  </b>{' '}
                  a year.
                </>
              ) : period === 'year' ? (
                'A yearly figure, not a monthly one.'
              ) : (
                'A one-time total across the years you set, not a monthly figure.'
              )}
            </p>
          </div>

          <dl className="m-0 flex flex-col">
            {result.rows.map(([label, val]) => (
              <div
                key={label}
                className="flex justify-between gap-3 border-t border-slate-200 py-2 text-[0.9rem]"
              >
                <dt className="min-w-0 text-slate-500">{label}</dt>
                <dd className="m-0 whitespace-nowrap text-right font-mono font-medium tabular-nums text-slate-900">
                  {val}
                </dd>
              </div>
            ))}
          </dl>

          <p className="m-0 text-[0.8rem] leading-snug text-slate-500">
            {result.note}
          </p>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="mb-2 text-lg font-semibold">3. One way to improve this</h3>
            <p className="mb-2.5 text-[0.95rem] leading-relaxed text-slate-700">
              {calc.cta.text}
            </p>
            <a
              href={calc.cta.url}
              target="_blank"
              rel="noopener sponsored"
              className="inline-block rounded-md bg-teal-800 px-[18px] py-2.5 font-semibold text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
            >
              {calc.cta.btn}
            </a>
            <p className="mt-2.5 text-[0.78rem] text-slate-500">
              Optional third-party service; pricing may apply. This is a referral link. If you sign up through it, I may earn a
              commission at no extra cost to you.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <CopyLink url={shareUrl} />
          </div>
        </aside>
      </div>

      {calc.research && (
        <ResearchSection
          key={calc.id}
          research={calc.research}
          name={calc.name}
        />
      )}
    </div>
  );
}
