import SiteReport from './SiteReport';
import { useState } from 'react';
import { CALCS, getCalc } from '@/lib/calculators';
import { reviews, softwarePath } from '@/lib/buyer';
import { offerPages } from '@/lib/offerPages';
import { Mark } from './Buyer';
import FreeOptions from './FreeOptions';

import {guides,discount,titles} from '@/lib/guides';

export function GuideLinks() {
  return (
    <section className="decision">
      <h2>Buying guides</h2>
      <div className="guide-links">
        {guides.map((g) => (
          <a key={g.slug} href={'/guides/' + g.slug + '/'}>
            {g.title} →
          </a>
        ))}
        <a href={discount}>How many extra sales do I need after a discount? →</a>
      </div>
    </section>
  );
}

const hubspot = {
  name: 'HubSpot',
  id: 'hubspot',
  audience: 'Small teams tracking contacts and deals.',
  price: 'Free CRM available. Check paid seats and automation limits.',
  advantage: 'Start with contact history and a shared pipeline.',
  avoid: 'You require advanced automation on the free tier.',
  url: 'https://www.hubspot.com/products/crm/contact-management',
};
const options = [
  ...CALCS.map((c) => ({
    ...reviews[c.id],
    name: c.name,
    id: c.id,
    audience: offerPages[c.id]?.audience,
    url: softwarePath(c.id),
  })),
  hubspot,
];
function Comparison({ query }: { query: string }) {
  const params = new URLSearchParams(query);
  const [ids, setIds] = useState(() => {
    const a = options.find((o) => o.id === params.get('a'))?.id ?? 'highlevel';
    const b =
      options.find((o) => o.id !== a && o.id === params.get('b'))?.id ??
      (a === 'hubspot' ? 'highlevel' : 'hubspot');
    return [a, b];
  });
  const pair = ids.map((id) => options.find((o) => o.id === id)!);
  return (
    <section className="decision">
      <h2>Compare software</h2>
      <div className="comparison">
        {pair.map((item, i) => (
          <div key={i}>
            <select
              aria-label={'Product ' + (i + 1)}
              value={item.id}
              onChange={(e) => setIds(ids.map((id, j) => (i === j ? e.target.value : id)))}
            >
              {options.map((o) => (
                <option key={o.id} value={o.id} disabled={o.id === pair[1 - i].id}>
                  {o.name}
                </option>
              ))}
            </select>
            <p>
              <b>Best for</b>
              {item.audience}
            </p>
            <p>
              <b>Starting cost</b>
              {item.price}
            </p>
            <p>
              <b>Main advantage</b>
              {item.advantage}
            </p>
            <p>
              <b>Skip it if</b>
              {item.avoid}
            </p>
            <a href={item.url}>{item.id === 'hubspot' ? 'Check HubSpot' : 'Calculate return'} →</a>
          </div>
        ))}
      </div>
      <a href={'/compare/?a=' + ids[0] + '&b=' + ids[1]}>Link to this comparison</a>
    </section>
  );
}
const goals = [
  ['Sales', 'HighLevel', 'QuoteIQ', 'Manage marketing follow-up', 'Schedule jobs and send invoices'],
  ['Marketing', 'HYROS', 'HYROS AIR', 'Match spend to orders', 'Recover eligible visitors who leave without buying'],
  ['Healthcare', 'Dermis', 'Ataraxis', 'Retain existing med spa patients', 'Staff a US practice front desk or billing team'],
  ['Operations', 'Synder', 'Odoo', 'Reconcile payments', 'Connect inventory and accounts'],
  ['Lower expenses', 'Wise', 'Metricool', 'Cut currency fees', 'Consolidate social scheduling'],
  ['Prospecting', 'Apollo', 'Smartlead', 'Find contact details', 'Manage email replies'],
];
function Finder() {
  const [goal, choose] = useState(0);
  const [task, answer] = useState(-1);
  const calc = task < 0 ? undefined : CALCS.find((c) => c.name === goals[goal][task + 1]);
  return (
    <section className="decision">
      <h2>Find a starting point</h2>
      <div className="facts">
        <label>
          1. What needs attention?
          <select
            value={goal}
            onChange={(e) => {
              choose(+e.target.value);
              answer(-1);
            }}
          >
            {goals.map(([name], i) => (
              <option value={i} key={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          2. Which task matters most?
          <select value={task} onChange={(e) => answer(+e.target.value)}>
            <option value="-1">Choose a task</option>
            {goals[goal].slice(3).map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {calc && (
        <p role="status">
          <a href={softwarePath(calc.id)}>Explore {calc.name} →</a> {reviews[calc.id].advantage}
        </p>
      )}
    </section>
  );
}

export function Pages({ path, query = '' }: { path: string; query?: string }) {
  if (path === '/website-report/') return <SiteReport/>;
  const guide = guides.find((g) => path === '/guides/' + g.slug + '/');
  return (
    <div className="pages">
      <h1>{titles[path]}</h1>
      {guide && (
        <article className="decision reading">
          <p>{guide.intro}</p>
          <h2>{guide.heading}</h2>
          <p>{guide.detail}</p>
          <h2>Test it against your numbers</h2>
          <p>{guide.test}</p>
          <a className="ea-primary" href={softwarePath(guide.id)}>
            Open the {getCalc(guide.id)?.name} calculator →
          </a>
          {guide.slug === 'highlevel-vs-hubspot' && <Comparison query="" />}
        </article>
      )}
      {path === '/about/' && (
        <article className="decision reading">
          <p>
            Efficient Ads is a software directory and calculator site operated by Juraj Brandobur in Slovakia.
            We help business owners put a number on a problem before choosing a tool.
          </p>
          <h2>How we select software</h2>
          <p>
            We start with a task, identify a measurable cost or missed opportunity and review the vendor’s
            published use cases. We consider audience, operating costs, limitations and a practical
            alternative. The directory includes referral partners and covers a selection of the market.
          </p>
          <p>
            The questionnaire matches two answers to a task. It does not rank vendors by commission. A
            referral may earn us money at no additional cost to you.{' '}
            <a href="/#affiliate-disclosure">Read the disclosure</a>.
          </p>
          <h2>What the numbers mean</h2>
          <p>
            Default numbers are examples. The realistic scenario uses your inputs, while the other two vary
            one assumption by 25% within its limits. This is a sensitivity test, not a forecast. Check a
            current quote and test the workflow before committing.
          </p>
          <p>
            Our desk assessments are separate from vendor-selected testimonials. We do not independently
            verify those outcomes or claim hands-on testing. The review date refers to the editorial
            assessment. Prices and plan limits can change.
          </p>
          <p>
            Reviewed 12 December 2026 · <a href="/#contact">Contact us or suggest a correction</a>
          </p>
        </article>
      )}
      {path === '/free-trials/' && <FreeOptions />}
      {path === '/compare/' && (
        <>
          <Finder />
          <Comparison query={query} />
        </>
      )}
      {path === '/software/' &&
        [...new Set(CALCS.map((c) => c.category))].map((group) => (
          <section className="decision" key={group}>
            <h2>{group}</h2>
            <div className="guide-links">
              {CALCS.filter((c) => c.category === group).map((c) => (
                <a key={c.id} href={softwarePath(c.id)}>
                  <Mark calc={c} />
                  {c.name}
                </a>
              ))}
            </div>
          </section>
        ))}
      <GuideLinks />
    </div>
  );
}
