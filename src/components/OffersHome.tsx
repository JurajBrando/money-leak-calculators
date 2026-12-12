import { GuideLinks } from './Pages';
import { Mark } from './Buyer';
import { softwarePath } from '@/lib/buyer';
import { getCalc, money } from '@/lib/calculators';
import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Calculator,
  CalendarDays,
  Database,
  Megaphone,
  PhoneCall,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PROBLEMS, type Offer } from '@/lib/offers';

const problems = {
  ads: {
    label: 'Marketing',
    title: 'Find out which ads drive sales',
    icon: Megaphone,
    tone: 'lime',
    keywords: 'roas paid media attribution ad spend',
  },
  jobs: {
    label: 'Home services',
    title: 'Win more quotes and jobs',
    icon: PhoneCall,
    tone: 'clay',
    keywords: 'contractor plumbing estimate dispatch field service',
  },
  brand: {
    label: 'Ecommerce',
    title: 'Find fake stores and copycats',
    icon: ShieldCheck,
    tone: 'blue',
    keywords: 'scams counterfeit monitoring domains impersonation trademark',
  },
  inquiries: {
    label: 'Sales',
    title: 'Follow up with more leads',
    icon: BriefcaseBusiness,
    tone: 'lavender',
    keywords: 'agency crm pipeline inquiries lead follow up',
  },
  patients: {
    label: 'Clinics',
    title: 'Bring patients back',
    icon: CalendarDays,
    tone: 'clay',
    keywords: 'med spa membership referral loyalty patients aesthetics',
  },
  staff: {
    label: 'Operations',
    title: 'Staff your front desk',
    icon: Users,
    tone: 'lime',
    keywords: 'US healthcare therapy billing staff outsourcing hire virtual assistants team',
  },
  data: {
    label: 'Enterprise data',
    title: 'Explore a data partnership',
    icon: Database,
    tone: 'blue',
    keywords: 'enterprise ai operational documentation data monetization',
  },
};

const highlights = [
  {
    title: 'Am I profitable?',
    detail: 'Check profit, margin, and how much you need to sell to break even.',
    href: '#tool-am-i-profitable',
    icon: Calculator,
  },
  {
    title: 'Can I afford this discount?',
    detail: 'Find the extra sales needed to keep the same profit after a price cut.',
    href: './tools/discount-calculator/',
    icon: BarChart3,
  },
  {
    title: 'Are there sites copying my brand?',
    detail: 'Find lookalike domains and download a report you can share.',
    href: './tools/brand-protection-report/',
    icon: ShieldCheck,
  },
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
  const [count, change] = useState(6);
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const items = Object.entries(problems).flatMap(([id, details]) => {
    const problem = PROBLEMS.find((entry) => entry.id === id);
    if (!problem) return [];
    const search = [
      details.label,
      details.title,
      details.keywords,
      problem.headline,
      problem.detail,
      ...problem.offers.map(({ brand, tier, what }) => [brand, tier, what].join(' ')),
    ]
      .join(' ')
      .toLowerCase();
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
          <span className="eyebrow">Software directory &nbsp; / &nbsp; 40 free calculators</span>
          <h1 id="directory-title">
            Will the software <em>pay for itself?</em>
          </h1>
          <p>Find tools for your business, compare costs and see what it takes to break even.</p>
          <div className="ea-hero-actions">
            <button type="button" className="ea-primary" onClick={browse}>
              Browse by problem <ArrowDown size={18} />
            </button>
            <a className="ea-secondary" href="/software/">
              All calculators <ArrowRight size={17} />
            </a>
          </div>
        </div>
        <section className="preview-calc">
          <div className="flex items-center justify-between">
            <b className="flex items-center gap-2">
              <Calculator size={19} /> Subscription savings
            </b>
            <small>HighLevel</small>
          </div>
          <div className="preview-value" aria-live="polite">
            {money(count * 90 - 297)} <small>/ month</small>
          </div>
          <label htmlFor="subscriptions">Replace {count} tools at $90 each</label>
          <input
            id="subscriptions"
            type="range"
            min="1"
            max="12"
            value={count}
            onChange={(e) => change(+e.target.value)}
          />
          {['Today', 'After switching'].map((label, i) => (
            <div key={label} className="mb-3">
              <div className="flex justify-between">
                {label}
                <b>{money(i ? 297 : count * 90)}</b>
              </div>
              <span className="track">
                <i style={{ width: (100 * (i ? 297 : count * 90)) / 1080 + '%' }} />
              </span>
            </div>
          ))}
          <a href={'/software/highlevel/#estimate=1&tools=' + count}>
            Edit all costs and margins <ArrowRight size={17} />
          </a>
        </section>
      </section>

      <a className="report-link" href="/website-report/">
        <BarChart3 size={27}/><span><b>Get a free website report</b><small>Check SEO, business software, trust signals and sales opportunities.</small></span><ArrowRight/>
      </a>
      <section className="ea-home-section" aria-labelledby="problems-heading">
        <div className="ea-section-heading">
          <div>
            <h2 id="problems-heading" tabIndex={-1}>
              What do you want to fix?
            </h2>
            <p>Choose a problem to see the software and estimate what it could be worth to you.</p>
          </div>
          <label className="ea-search">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Search problems or software</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search problems or software"
            />
          </label>
        </div>
        {words.length > 0 && (
          <p className="ea-search-status" role="status">
            {items.length} {items.length === 1 ? 'match' : 'matches'}
          </p>
        )}
        {items.length ? (
          <div className="ea-problem-grid">
            {items.map(({ problem, title, label, icon: Icon, tone }) => (
              <article
                className={'ea-problem' + (!words.length && problem.id === 'data' ? ' ea-problem-wide' : '')}
                key={problem.id}
              >
                <div className="ea-problem-copy">
                  <div className="ea-card-label">
                    <span className={'ea-icon ea-icon-' + tone}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    {label}
                  </div>
                  <h3>{title}</h3>
                  <p>
                    {problem.id === 'data'
                      ? 'See how companies can earn revenue from approved operational datasets.'
                      : problem.detail}
                  </p>
                </div>
                <div className="ea-card-offers">
                  {offerGroups(problem.offers).map(({ offer, tiers }) => (
                    <a
                      className="ea-offer-link"
                      key={offer.id}
                      href={softwarePath(offer.id)}
                      aria-label={'Explore ' + offer.brand + (tiers.length ? ' ' + tiers.join(' and ') : '')}
                    >
                      <span className="flex items-center gap-2">
                        <Mark calc={getCalc(offer.id)!} />
                        <strong>{offer.brand}</strong>
                        {tiers.length > 0 && <small>{tiers.join(' · ')}</small>}
                      </span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="ea-empty">
            No problems match that search.{' '}
            <button type="button" onClick={() => setQuery('')}>
              Clear search
            </button>
          </p>
        )}
      </section>

      <section className="ea-home-section ea-featured" aria-labelledby="featured-tools-heading">
        <div className="ea-section-heading">
          <div>
            <h2 id="featured-tools-heading">Run the numbers for free</h2>
            <p>No signup required.</p>
          </div>
          <button type="button" className="ea-secondary" onClick={onFreeTools}>
            All free tools <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="ea-featured-grid">
          {highlights.map(({ title, detail, href, icon: Icon }) => (
            <a key={title} className="ea-featured-link" href={href}>
              <Icon size={23} aria-hidden="true" />
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
      <GuideLinks />
    </div>
  );
}
