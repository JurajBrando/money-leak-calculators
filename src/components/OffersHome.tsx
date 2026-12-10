import type { ReactNode } from 'react';
import { PROBLEMS, offerName } from '@/lib/offers';

export default function OffersHome({
  onOpen,
  chips,
}: {
  onOpen: (id: string) => void;
  chips?: ReactNode;
}) {
  const hasLoneLast = PROBLEMS.length % 2 === 1;
  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="m-0 text-[1.7rem] font-semibold leading-tight text-slate-900">
          What's costing your business money?
        </h2>
        <p className="mt-2 max-w-[58ch] text-[0.98rem] leading-relaxed text-slate-600">
          Find the right solution for your business. Calculate what you could save before spending anything.
        </p>
      </section>

      <nav aria-label="Popular free tools" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-teal-900">
        <a className="underline" href="./tools/discount-calculator/">Discount Break-Even Calculator</a>
        <a className="underline" href="./tools/crew-size-calculator/">Crew Size Calculator</a>
        <a className="underline" href="./tools/brand-protection-report/">Brand Protection Report</a>
      </nav>

      {chips}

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
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

    </div>
  );
}
