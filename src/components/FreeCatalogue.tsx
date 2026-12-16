import { useState } from 'react';
import { ArrowRight, BarChart3, BriefcaseBusiness, Calculator, Database, FileSpreadsheet, Globe2, MapPin, Search, ShieldCheck, SlidersHorizontal, Video } from 'lucide-react';
import { TOOLS, toolPath } from '@/lib/tools';
import { RESOURCES } from '@/lib/resources';
import { resourceLabel, toolLabel } from '@/lib/labels';

const toolGroups = [
  { title: 'Find leads & companies', icon: BriefcaseBusiness, ids: 'gleif ownership government funding opportunities hiring new-companies contract-wins overture-leads domains tech-filter' },
  { title: 'Clean & prepare data', icon: FileSpreadsheet, ids: 'business-data enrichment matching normalize conversion crm lead-list invoice site-order freshness' },
  { title: 'Check risk & deliverability', icon: ShieldCheck, ids: 'email-check dns brand-lookalikes lookalike-comparison fake-shop-warnings' },
  { title: 'Plan costs & profitability', icon: Calculator, ids: 'am-i-profitable product-ad-limits job-priority crew-size missed-lead-calculator' },
  { title: 'Measure marketing & competitors', icon: BarChart3, ids: 'landing-page-check campaign-tagging seo-scorecard price-stock' },
  { title: 'Create videos & presentations', icon: Video, ids: 'vertical-clip powerpoint-builder' },
];

const resourceGroups = [
  { title: 'Find companies & owners', icon: BriefcaseBusiness, ids: 'gleif companies uscompanies worldfirms openregistry ukch' },
  { title: 'Follow funding & contracts', icon: BarChart3, ids: 'sec-form-d fedspend usaspending edgar' },
  { title: 'Find places & storefronts', icon: MapPin, ids: 'alltheplaces overture fsq wdc' },
  { title: 'Explore domains, ads & technology', icon: Globe2, ids: 'dnsniffer ads owi technographics' },
];

const collections = {
  tools: TOOLS.map((tool) => ({ ...tool, label: toolLabel(tool) })),
  resources: RESOURCES.map((resource) => ({ ...resource, label: resourceLabel(resource) })),
};

export default function FreeCatalogue({ kind }: { kind: 'tools' | 'resources' }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const tools = kind === 'tools';
  const items = collections[kind];
  const groups = tools ? toolGroups : resourceGroups;
  const prefix = tools ? 'tool-' : 'res-';
  const assigned = new Set(groups.flatMap((group) => group.ids.split(' ').map((id) => prefix + id)));
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const headings = [...groups, { title: 'More ways to work', icon: Database, ids: '' }];
  const sections = headings.map(({ title, icon, ids }) => ({
    title, icon,
    items: items.filter((item) => {
      const included = ids ? ids.split(' ').some((id) => prefix + id === item.id) : !assigned.has(item.id);
      const text = [item.label, item.name, item.blurb, title, item.id.replace(/-/g, ' ')].join(' ').toLowerCase();
      return included && (!category || title === category) && words.every((word) => text.includes(word));
    }),
  })).filter((section) => section.items.length);
  const count = sections.reduce((total, section) => total + section.items.length, 0);
  const title = tools ? 'Free Tools' : 'Free Resources';

  return (
    <div className="ea-library">
      <header className="ea-library-hero">
        <h1>{title}</h1>
        <p>{tools ? 'Find a calculator or workflow for the task in front of you.'
          : 'Find public datasets, see what they contain, and choose where to download or browse them.'}</p>
      </header>
      {tools && <a className="report-link" href="/website-report/"><ShieldCheck/><b>Website report · SEO, Google ratings, technology and brand protection</b><ArrowRight/></a>}
      <div className="ea-library-controls">
        <label className="ea-search">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">Search {title.toLowerCase()}</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder={tools ? 'Search tools, e.g. price, SEO, or profit' : 'Search resources, e.g. funding or locations'} />
        </label>
        <label className="ea-library-filter">
          <SlidersHorizontal size={17} aria-hidden="true" />
          <span className="sr-only">Filter by task</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All tasks</option>
            {groups.map((group) => <option key={group.title}>{group.title}</option>)}
          </select>
        </label>
      </div>
      {(words.length > 0 || category) && <p className="ea-search-status" role="status">{count} {count === 1 ? 'match' : 'matches'}</p>}
      {sections.length ? sections.map(({ title: heading, icon: Icon, items: groupItems }) => (
        <section className="ea-library-group" key={heading}>
          <h2><Icon size={20} aria-hidden="true" /> {heading}</h2>
          <div className="ea-library-grid">
            {groupItems.map((item) => (
              <article className="ea-library-card" key={item.id}>
                <h3>{item.label}</h3>
                <p>{item.blurb}</p>
                <a className="ea-action ea-action-secondary" href={tools ? toolPath(item.id) : '#' + item.id}
                  aria-label={(tools ? 'Open ' : 'Get data for ') + item.label}>
                  {tools ? 'Open tool' : 'View downloads'} <ArrowRight size={16} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>
      )) : <p className="ea-empty">No matches. <button type="button" onClick={() => { setQuery(''); setCategory(''); }}>Clear filters</button></p>}
    </div>
  );
}
