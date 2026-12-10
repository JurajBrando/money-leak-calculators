import { useEffect, useMemo, useRef, useState } from 'react';
import { ChartNoAxesColumnIncreasing, Search } from 'lucide-react';
import CalcView from '@/components/CalcView';
import BusinessDataTool from '@/components/BusinessDataTool';
import BusinessIntelligence from '@/components/BusinessIntelligence';
import ContractWins from '@/components/ContractWins';
import DomainFinder from '@/components/DomainFinder';
import LeadMagnetTool from '@/components/LeadMagnetTool';
import OwnerEconomicsTool from '@/components/OwnerEconomicsTool';
import JobPriorityTool from '@/components/JobPriorityTool';
import CrewSizeTool from '@/components/CrewSizeTool';
import ProfitabilityTool from '@/components/ProfitabilityTool';
import SnapshotScorecardTool from '@/components/SnapshotScorecardTool';
import PowerPointBuilder from '@/components/PowerPointBuilder';
import VerticalClipTool from '@/components/VerticalClipTool';
import EmailCheckTool from '@/components/EmailCheckTool';
import ExtractTool from '@/components/ExtractTool';
import HiringPulse from '@/components/HiringPulse';
import LeadCleanTool from '@/components/LeadCleanTool';
import NewCompanies from '@/components/NewCompanies';
import OffersHome from '@/components/OffersHome';
import OvertureLeads from '@/components/OvertureLeads';
import ResourceView from '@/components/ResourceView';
import TechFilter from '@/components/TechFilter';
import { CALCS, CATEGORIES, getCategory, getCalc } from '@/lib/calculators';
import { RESOURCES, getResource } from '@/lib/resources';
import { TOOLS, getTool } from '@/lib/tools';
import { resourceLabel, toolLabel } from '@/lib/labels';

const FREE_TOOLS_TAB = 'Free Tools';
const FREE_RESOURCES_TAB = 'Free Resources';
const RECOMMENDED_TAB = 'Recommended Software';

interface ChipDef {
  id: string;
  /** The question or benefit shown in the tab. */
  label: string;
  /** Service or dataset name, kept for the tooltip. */
  hint: string;
  active: boolean;
}

function Chip({
  chip,
  onSelect,
  block,
}: {
  chip: ChipDef;
  onSelect: (id: string) => void;
  block?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(chip.id)}
      aria-current={chip.active ? 'page' : undefined}
      title={chip.hint}
      className={[
        'flex items-center justify-between gap-4 rounded-md border text-left transition-colors',
        block ? 'px-3 py-1.5 text-[0.86rem] font-medium leading-snug' : 'px-3.5 py-2 text-[0.92rem] font-medium',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800',
        chip.active
          ? 'border-teal-800 bg-teal-800 text-white'
          : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:bg-stone-50 hover:text-teal-900',
      ].join(' ')}
    >
      <span className="min-w-0">{chip.label}</span>
      {block ? (
        <span aria-hidden="true" className={chip.active ? 'flex-none text-white/70' : 'flex-none text-slate-400'}>
          &rarr;
        </span>
      ) : null}
    </button>
  );
}

function Catalogue({ group, onSelect }: {
  group: { label: string; items: ChipDef[] };
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matching = group.items.filter((item) => words.every((word) => (item.label + ' ' + item.hint).toLowerCase().includes(word)));
  const visible = words.length || showAll ? matching : matching.filter((item, index) => index < 8 || item.active);
  return (
    <nav aria-label={group.label} className="ea-catalogue">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2>{group.label}</h2>
        <label className="ea-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search {group.label.toLowerCase()}</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={'Search ' + group.label.toLowerCase()} />
        </label>
      </div>
      {words.length > 0 && <p className="ea-search-status" role="status">{matching.length} {matching.length === 1 ? 'match' : 'matches'}</p>}
      {visible.length ? (
        <div className="flex flex-wrap gap-2">
          {visible.map((chip) => <Chip key={chip.id} chip={chip} onSelect={onSelect} />)}
        </div>
      ) : <p className="text-sm text-slate-600">No results. Try a different keyword.</p>}
      {!words.length && group.items.length > 8 && (
        <button type="button" className="mt-3 text-sm font-semibold text-teal-900 underline" aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : 'Show all ' + group.items.length}</button>
      )}
    </nav>
  );
}

interface Route {
  home: boolean;
  calc: string | null;
  tool: string | null;
  resource: string | null;
}

function routeFromHash(): Route {
  const h = window.location.hash.replace('#', '');
  if (!h || h === 'start') return { home: true, calc: null, tool: null, resource: null };
  if (getTool(h)) return { home: false, calc: null, tool: h, resource: null };
  if (getResource(h)) return { home: false, calc: null, tool: null, resource: h };
  return { home: false, calc: CALCS.some((c) => c.id === h) ? h : CALCS[0].id, tool: null, resource: null };
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash);
  const typeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onHash = () => {
      setRoute(routeFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const calc = useMemo(
    () => getCalc(route.calc ?? '') ?? CALCS[0],
    [route.calc],
  );
  const category = useMemo(
    () => getCategory(calc.id) ?? CATEGORIES[0],
    [calc.id],
  );
  const tool = useMemo(() => (route.tool ? getTool(route.tool) : undefined), [
    route.tool,
  ]);
  const resource = useMemo(
    () => (route.resource ? getResource(route.resource) : undefined),
    [route.resource],
  );

  const tabs = [
    ...CATEGORIES.map((c) => ({ label: c.label, count: c.calcs.length })),
    { label: FREE_TOOLS_TAB, count: TOOLS.length },
    { label: FREE_RESOURCES_TAB, count: RESOURCES.length },
  ];

  const shareUrl = `${window.location.origin}${window.location.pathname}#${calc.id}`;

  const chips = useMemo<ChipDef[]>(() => category.calcs.map((c) => ({
    id: c.id,
    label: c.name,
    hint: c.blurb,
    active: c.id === calc.id && !route.home,
  })), [category, calc.id, route.home]);

  const freeGroup = useMemo(() => {
    if (tool) return {
      label: FREE_TOOLS_TAB,
      items: TOOLS.map((t) => ({
        id: t.id,
        label: toolLabel(t),
        hint: t.blurb,
        active: t.id === tool.id,
      })),
    };
    if (resource) return {
      label: FREE_RESOURCES_TAB,
      items: RESOURCES.map((r) => ({
        id: r.id,
        label: resourceLabel(r),
        hint: r.blurb,
        active: r.id === resource.id,
      })),
    };
    return null;
  }, [tool, resource]);

  const select = (id: string) => {
    window.location.hash = id;
    setRoute(routeFromHash());
  };

  const selectTab = (label: string) => {
    if (label === FREE_TOOLS_TAB) {
      select(tool?.id ?? TOOLS[0].id);
      return;
    }
    if (label === FREE_RESOURCES_TAB) {
      select(resource?.id ?? RESOURCES[0].id);
      return;
    }
    if (label === RECOMMENDED_TAB) {
      select('start');
      return;
    }
    const target = CATEGORIES.find((c) => c.label === label);
    if (target) select(target.calcs[0].id);
  };

  const activeTab = route.home ? RECOMMENDED_TAB
    : tool ? FREE_TOOLS_TAB
    : resource ? FREE_RESOURCES_TAB
    : category.label;

  const onTypeKey = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = tabs.length - 1;
    let next = -1;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next < 0) return;
    event.preventDefault();
    typeRefs.current[next]?.focus();
    selectTab(tabs[next].label);
  };

  const chipNav = chips.length ? (
    <nav aria-label={`${category.label} calculators`} className="grid gap-2 md:grid-cols-2">
      {chips.map((chip) => (
        <Chip key={chip.id} chip={chip} onSelect={select} block />
      ))}
    </nav>
  ) : null;

  return (
    <div className="ea-site flex min-h-screen flex-col">
      <header className="ea-site-header">
        <div className="ea-header-inner">
        <a className="ea-brand" href="#start">
          <span className="ea-brand-mark"><ChartNoAxesColumnIncreasing size={21} aria-hidden="true" /></span>
          Efficient Ads
        </a>
        <nav
          role="tablist"
          aria-label="Main navigation"
          className="ea-topnav"
        >
          {tabs.map((tab, index) => {
            const isActive = tab.label === activeTab;
            return (
              <button
                key={tab.label}
                ref={(node) => {
                  typeRefs.current[index] = node;
                }}
                role="tab"
                type="button"
                aria-selected={isActive}
                tabIndex={isActive || (!activeTab && index === 0) ? 0 : -1}
                onClick={() => selectTab(tab.label)}
                onKeyDown={(event) => onTypeKey(event, index)}
                className="ea-tab"
              >
                {tab.label === RECOMMENDED_TAB ? 'Directory' : tab.label}
              </button>
            );
          })}
        </nav>
        </div>
      </header>

      <main className="ea-main flex flex-col gap-6">
        {freeGroup && <Catalogue key={freeGroup.label} group={freeGroup} onSelect={select} />}

        {route.home || freeGroup ? null : chipNav}

        {route.home ? (
          <OffersHome onFreeTools={() => selectTab(FREE_TOOLS_TAB)} />
        ) : resource ? (
          <ResourceView key={resource.id} resource={resource} />
        ) : tool ? (
          tool.kind === 'business-intelligence' ? (
            <BusinessIntelligence key={tool.id} tool={tool} />
          ) : tool.kind === 'business-data' ? (
            <BusinessDataTool key={tool.id} tool={tool} />
          ) : tool.kind === 'lead-list' ? (
            <LeadCleanTool key={tool.id} tool={tool} />
          ) : tool.kind === 'email-check' ? (
            <EmailCheckTool key={tool.id} tool={tool} />
          ) : tool.id === 'tool-price-stock' || tool.id === 'tool-seo-scorecard' ? (
            <SnapshotScorecardTool key={tool.id} seo={tool.id === 'tool-seo-scorecard'} />
          ) : tool.id === 'tool-vertical-clip' ? (
            <VerticalClipTool key={tool.id} />
          ) : tool.id === 'tool-powerpoint-builder' ? (
            <PowerPointBuilder key={tool.id} />
          ) : tool.id === 'tool-am-i-profitable' ? (
            <ProfitabilityTool key={tool.id} />
          ) : tool.id === 'tool-crew-size' ? (
            <CrewSizeTool key={tool.id} />
          ) : tool.id === 'tool-job-priority' ? (
            <JobPriorityTool key={tool.id} />
          ) : tool.kind === 'owner-economics' ? (
            <OwnerEconomicsTool key={tool.id} tool={tool} />
          ) : tool.kind === 'lead-magnet' ? (
            <LeadMagnetTool key={tool.id} tool={tool} />
          ) : tool.kind === 'domains' ? (
            <DomainFinder key={tool.id} tool={tool} />
          ) : tool.kind === 'tech-filter' ? (
            <TechFilter key={tool.id} tool={tool} />
          ) : tool.kind === 'overture-leads' ? (
            <OvertureLeads key={tool.id} tool={tool} />
          ) : tool.kind === 'hiring' ? (
            <HiringPulse key={tool.id} tool={tool} />
          ) : tool.kind === 'new-companies' ? (
            <NewCompanies key={tool.id} tool={tool} />
          ) : tool.kind === 'contracts' ? (
            <ContractWins key={tool.id} tool={tool} />
          ) : (
            <ExtractTool key={tool.id} tool={tool} />
          )
        ) : (
          <CalcView
            calc={calc}
            shareUrl={shareUrl}
            categoryLabel={category.label}
          />
        )}
      </main>

      <footer className="ea-footer">
        <div className="ea-footer-inner flex flex-wrap justify-between gap-3">
          <p>Calculators provide estimates. Efficient Ads may earn a commission from referral links at no extra cost to you.</p>
          {route.home && <a className="underline" href="https://unsplash.com/photos/QckxruozjRg">Photo by Annie Spratt</a>}
        </div>
      </footer>
    </div>
  );
}
