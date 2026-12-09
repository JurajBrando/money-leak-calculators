import { DATASET, OFFERS, PROBLEMS, offerName } from '@/lib/offers';

const nf = new Intl.NumberFormat('en-US');

export default function OffersHome({ onOpen }: { onOpen: (id: string) => void }) {
  const leadsFit = OFFERS.reduce((sum, offer) => sum + offer.leads, 0);
  const hasLoneLast = PROBLEMS.length % 2 === 1;
  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="m-0 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-teal-800">
          {OFFERS.length} offers matched to {nf.format(DATASET.companies)} companies
        </p>
        <h2 className="mt-2 text-[1.7rem] font-semibold leading-tight text-slate-900">
          What's costing your business money?
        </h2>
        <p className="mt-2 max-w-[58ch] text-[0.98rem] leading-relaxed text-slate-600">
          Find the right solution for your business. Calculate what you could save before spending anything.
        </p>
        <dl className="mt-5 flex flex-wrap gap-x-9 gap-y-3 border-t border-slate-100 pt-4">
          {[
            ['Rows matched', nf.format(DATASET.rows)],
            ['Companies', nf.format(DATASET.companies)],
            ['File size', DATASET.size],
            ['Leads fit', nf.format(leadsFit)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="m-0 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate-500">{label}</dt>
              <dd className="m-0 text-[1.05rem] font-semibold tabular-nums text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="problems-heading">
        <h2 id="problems-heading" className="m-0 text-[1.15rem] font-semibold text-slate-900">
          Start with the problem
        </h2>
        <p className="mt-1 max-w-[62ch] text-[0.9rem] text-slate-600">
          Pick what is costing you money. The solution sits underneath it, not the other way round.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {PROBLEMS.map((problem, index) => {
            const wide = hasLoneLast && index === PROBLEMS.length - 1;
            return (
              <article
                key={problem.id}
                className={[
                  'flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm',
                  wide ? 'md:col-span-2 md:flex-row md:items-center md:justify-between md:gap-8' : '',
                ].join(' ')}
              >
                <div className={wide ? 'md:max-w-[52ch]' : 'flex-1'}>
                  <h3 className="m-0 text-[1.02rem] font-semibold leading-snug text-slate-900">
                    {problem.headline}
                  </h3>
                  <p className="mt-1.5 text-[0.9rem] leading-relaxed text-slate-600">{problem.detail}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 md:mt-0">
                  {problem.offers.map((offer) => (
                    <button
                      key={offerName(offer)}
                      type="button"
                      onClick={() => onOpen(offer.id)}
                      className="group min-w-[11rem] rounded-md border border-slate-300 bg-stone-50 px-3 py-2 text-left transition-colors hover:border-teal-800 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
                    >
                      <span className="block text-[0.9rem] font-medium text-slate-900 group-hover:text-teal-900">
                        {offerName(offer)}
                      </span>
                      <span className="block text-[0.78rem] leading-snug text-slate-600">{offer.what}</span>
                      <span className="mt-0.5 block font-mono text-[0.72rem] tabular-nums text-slate-500">
                        {nf.format(offer.leads)} leads fit
                      </span>
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="offers-heading">
        <h2 id="offers-heading" className="m-0 text-[1.15rem] font-semibold text-slate-900">
          All {OFFERS.length} offers
        </h2>
        <p className="mt-1 max-w-[62ch] text-[0.9rem] text-slate-600">
          The brand is secondary. Open any offer to see what it could be worth before you spend anything.
        </p>
        <ul className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white p-0">
          {PROBLEMS.flatMap((problem) =>
            problem.offers.map((offer) => (
              <li
                key={problem.id + offerName(offer)}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="m-0 text-[0.72rem] uppercase tracking-[0.08em] text-slate-500">
                    {problem.headline}
                  </p>
                  <p className="m-0 text-[0.95rem] font-medium text-slate-900">
                    {offerName(offer)}
                    <span className="ml-2 font-normal text-slate-500">{offer.what}</span>
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[0.8rem] tabular-nums text-slate-600">
                    {nf.format(offer.leads)} leads fit
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpen(offer.id)}
                    className="rounded border border-teal-800 px-3 py-1 text-[0.82rem] font-medium text-teal-900 transition-colors hover:bg-teal-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
                  >
                    Open calculator
                  </button>
                </div>
              </li>
            )),
          )}
        </ul>
      </section>
    </div>
  );
}
