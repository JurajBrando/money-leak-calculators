import { useState } from 'react';
import { ArrowDown, ArrowRight, BarChart3, BriefcaseBusiness, Calculator, CalendarDays, Database, Megaphone, PhoneCall, Search, ShieldCheck, Users } from 'lucide-react';
import { PROBLEMS, type Offer } from '@/lib/offers';

const problems = {
  ads: { label: 'Marketing', title: 'Find out which ads drive sales', icon: Megaphone, tone: 'lime', keywords: 'roas paid media attribution ad spend' },
  jobs: { label: 'Home services', title: 'Win more quotes and jobs', icon: PhoneCall, tone: 'clay', keywords: 'contractor plumbing estimate dispatch field service' },
  brand: { label: 'Ecommerce', title: 'Find fake stores and copycats', icon: ShieldCheck, tone: 'blue', keywords: 'scams counterfeit monitoring domains impersonation trademark' },
  inquiries: { label: 'Sales', title: 'Follow up with more leads', icon: BriefcaseBusiness, tone: 'lavender', keywords: 'agency crm pipeline inquiries lead follow up' },
  patients: { label: 'Clinics', title: 'Turn inquiries into appointments', icon: CalendarDays, tone: 'clay', keywords: 'dentist med spa doctor booking patients aesthetics' },
  staff: { label: 'Operations', title: 'Get admin work off your plate', icon: Users, tone: 'lime', keywords: 'staff outsourcing hire virtual assistants team' },
  data: { label: 'Enterprise data', title: 'Explore a data partnership', icon: Database, tone: 'blue', keywords: 'enterprise ai operational documentation data monetization' },
};

const highlights = [
  { title: 'Am I profitable?', detail: 'Check profit, margin, and how much you need to sell to break even.', href: '#tool-am-i-profitable', icon: Calculator },
  { title: 'Can I afford this discount?', detail: 'Find the extra sales needed to keep the same profit after a price cut.', href: './tools/discount-calculator/', icon: BarChart3 },
  { title: 'Are there sites copying my brand?', detail: 'Find lookalike domains and download a report you can share.', href: './tools/brand-protection-report/', icon: ShieldCheck },
];

function offerGroups(offers: Offer[]) {
  const groups = new Map<string, { offer: Offer; tiers: string[] }>();
  for (const offer of offers) {
    const existing = groups.get(offer.id);
    if (existing) {
      if (offer.tier) existing.tiers.push(offer.tier);
    } else {
      groups.set(offer.id, { offer, tiers: offer.tier ? [offer.tier] : [] });
    }
  }
  return [...groups.values()];
}

export default function OffersHome({ onFreeTools }: { onFreeTools: () => void }) {
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const items = Object.entries(problems).flatMap(([id, details]) => {
    const problem = PROBLEMS.find((entry) => entry.id === id);
    if (!problem) return [];
    const search = [details.label, details.title, details.keywords, problem.headline, problem.detail,
      ...problem.offers.map(({ brand, tier, what }) => [brand, tier, what].join(' '))].join(' ').toLowerCase();
    return words.every((word) => search.includes(word)) ? [{ ...details, problem }] : [];
  });
  const browse = () => {
    const heading = document.getElementById('problems-heading');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className="ea-home">
      <section className="ea-hero" aria-labelledby="directory-title">
        <div className="ea-hero-copy">
          <h1 id="directory-title">Find the right software for the problem you have.</h1>
          <p>Start with what’s costing you time, sales, or margin. See which tools fit and run the numbers before you buy.</p>
          <div className="ea-hero-actions">
            <button type="button" className="ea-primary" onClick={browse}>Browse business problems <ArrowDown size={18} aria-hidden="true" /></button>
            <button type="button" className="ea-secondary" onClick={onFreeTools}>Explore free tools <ArrowRight size={17} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="ea-hero-visual">
          <img src="./images/directory-team.webp" srcSet="./images/directory-team-small.webp 620w, ./images/directory-team.webp 1200w"
            sizes="(max-width: 650px) calc(100vw - 30px), 540px" alt="" width={1200} height={1040} fetchPriority="high" />
          <a className="ea-hero-example" href="./tools/discount-calculator/">
            <Calculator size={23} aria-hidden="true" />
            <span><strong>100 → 134 units</strong><small>Sales needed after a 10% discount in this example</small></span>
            <ArrowRight size={19} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="ea-home-section" aria-labelledby="problems-heading">
        <div className="ea-section-heading">
          <div>
            <h2 id="problems-heading" tabIndex={-1}>What do you want to fix?</h2>
            <p>Choose a problem to see the software and estimate what it could be worth to you.</p>
          </div>
          <label className="ea-search">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Search problems or software</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search problems or software" />
          </label>
        </div>
        {words.length > 0 && <p className="ea-search-status" role="status">{items.length} {items.length === 1 ? 'match' : 'matches'}</p>}
        {items.length ? (
          <div className="ea-problem-grid">
            {items.map(({ problem, title, label, icon: Icon, tone }) => (
              <article className={'ea-problem' + (!words.length && problem.id === 'data' ? ' ea-problem-wide' : '')} key={problem.id}>
                <div className="ea-problem-copy">
                  <div className="ea-card-label"><span className={'ea-icon ea-icon-' + tone}><Icon size={20} aria-hidden="true" /></span>{label}</div>
                  <h3>{title}</h3>
                  <p>{problem.id === 'data' ? 'See how companies can earn revenue from approved operational datasets.' : problem.detail}</p>
                </div>
                <div className="ea-card-offers">{offerGroups(problem.offers).map(({ offer, tiers }) => (
                  <a className="ea-offer-link" key={offer.id} href={'#' + offer.id}
                    aria-label={'Explore ' + offer.brand + (tiers.length ? ' ' + tiers.join(' and ') : '')}>
                    <span><strong>{offer.brand}</strong>{tiers.length > 0 && <small>{tiers.join(' · ')}</small>}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </a>
                ))}</div>
              </article>
            ))}
          </div>
        ) : <p className="ea-empty">No problems match that search. <button type="button" onClick={() => setQuery('')}>Clear search</button></p>}
      </section>

      <section className="ea-home-section ea-featured" aria-labelledby="featured-tools-heading">
        <div className="ea-section-heading">
          <div><h2 id="featured-tools-heading">Run the numbers for free</h2><p>No signup required.</p></div>
          <button type="button" className="ea-secondary" onClick={onFreeTools}>All free tools <ArrowRight size={17} aria-hidden="true" /></button>
        </div>
        <div className="ea-featured-grid">
          {highlights.map(({ title, detail, href, icon: Icon }) => (
            <a key={title} className="ea-featured-link" href={href}>
              <Icon size={23} aria-hidden="true" />
              <span><strong>{title}</strong><small>{detail}</small></span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
