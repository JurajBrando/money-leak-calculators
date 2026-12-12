import { reviews, softwarePath } from '@/lib/buyer';
import { CALCS, type CalcDef } from '@/lib/calculators';

export function Mark({ calc }: { calc: CalcDef }) {
  const domain =
    calc.research?.source.url && new URL(calc.research.source.url).hostname.replace(/^www\./, '');
  return (
    <span className="brand-icon" aria-hidden="true">
      {calc.name[0]}
      {domain && (
        <img
          loading="lazy"
          alt=""
          referrerPolicy="no-referrer"
          src={'https://icons.duckduckgo.com/ip3/' + domain + '.ico'}
          onError={(e) => {
            e.currentTarget.hidden = true;
          }}
        />
      )}
    </span>
  );
}

export function Buyer({ calc }: { calc: CalcDef }) {
  const r = reviews[calc.id];
  const alt = CALCS.find((c) => c.name === r.alternative);
  return (
    <section className="decision">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>Our assessment</h2>
        <a href="/about/">How we choose · Reviewed 12 Dec 2026</a>
      </div>
      <div className="facts">
        <div>
          <b>Main advantage</b>
          {r.advantage}
        </div>
        <div>
          <b>Skip it if</b>
          {r.avoid}
        </div>
        <div>
          <b>Starting cost</b>
          {r.price} <a href={r.source ?? calc.research?.source.url}>Check vendor</a>
        </div>
        <div>
          <b>Alternative</b>
          {alt ? <a href={softwarePath(alt.id)}>{alt.name}</a> : r.alternative}
          <p>
            <a
              href={
                '/compare/?a=' +
                calc.id +
                '&b=' +
                (alt?.id ?? (calc.id === 'highlevel' ? 'hubspot' : 'highlevel'))
              }
            >
              Compare options →
            </a>
          </p>
        </div>
      </div>
      {calc.id === 'highlevel' && (
        <p className="mt-4">
          <b>Independent feedback · </b>Rajesh B. found that managing appointments and follow-ups together
          reduced switching between tools, but said configuring automations took time.{' '}
          <a href="https://www.g2.com/products/highlevel/reviews">G2 validated reviewer, 18 October 2026</a>.
        </p>
      )}
      {calc.id === 'synder' && (
        <p className="mt-4">
          <b>Customer example · </b>PlayYourCourt reports saving 480 hours and nearly $24,000 annually by
          automating transaction review.{' '}
          <a href="https://synder.com/book-a-demo/">Synder published this account</a>. Actual savings depend
          on volume and labour costs.
        </p>
      )}
    </section>
  );
}
