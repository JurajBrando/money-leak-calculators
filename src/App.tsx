import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChartNoAxesColumnIncreasing } from 'lucide-react';
import CalcView from '@/components/CalcView';
import BusinessDataTool from '@/components/BusinessDataTool';
import BusinessIntelligence from '@/components/BusinessIntelligence';
import ContractWins from '@/components/ContractWins';
import DomainFinder from '@/components/DomainFinder';
import LandingPageCheck from '@/components/LandingPageCheck';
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
import LeadStudioTool from '@/components/LeadStudioTool';
import { CALCS, CATEGORIES, getCategory, getCalc } from '@/lib/calculators';
import { getResource } from '@/lib/resources';
import { getTool } from '@/lib/tools';
import FreeCatalogue from '@/components/FreeCatalogue';
import LegalPage, { legalLinks, type LegalPageId } from '@/components/LegalPage';

const FEATURED_TOOL_TABS = [
  { label: 'Free Tech List', id: 'tool-tech-filter' },
  { label: 'Free Lead List', id: 'tool-overture-leads' },
  { label: 'Free Domain List', id: 'tool-domains' },
  { label: 'Free Agent Email Software', id: 'tool-lead-studio' },
];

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
}: {
  chip: ChipDef;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(chip.id)}
      aria-current={chip.active ? 'page' : undefined}
      title={chip.hint}
      className={[
        'rounded-md border px-3.5 py-2 text-left text-[0.92rem] font-medium transition-colors',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800',
        chip.active
          ? 'border-teal-800 bg-teal-800 text-white'
          : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:bg-stone-50 hover:text-teal-900',
      ].join(' ')}
    >
      {chip.label}
    </button>
  );
}

interface Route {
  home: boolean;
  legal?: LegalPageId;
  library?: 'tools' | 'resources';
  calc: string | null;
  tool: string | null;
  resource: string | null;
}

function routeFromHash(): Route {
  const h = window.location.hash.replace('#', '');
  if (!h || h === 'start') return { home: true, calc: null, tool: null, resource: null };
  if (h === 'free-tools' || h === 'free-resources') return {
    home: false, library: h === 'free-tools' ? 'tools' : 'resources', calc: null, tool: null, resource: null,
  };
  if (Object.prototype.hasOwnProperty.call(legalLinks, h)) return { home: false, legal: h as LegalPageId, calc: null, tool: null, resource: null };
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
    { label: FREE_TOOLS_TAB },
    ...FEATURED_TOOL_TABS,
    { label: FREE_RESOURCES_TAB },
  ];

  const shareUrl = `${window.location.origin}${window.location.pathname}#${calc.id}`;

  const chips = useMemo<ChipDef[]>(() => category.calcs.map((c) => ({
    id: c.id,
    label: c.name,
    hint: c.blurb,
    active: c.id === calc.id && !route.home,
  })), [category, calc.id, route.home]);

  const select = (id: string) => {
    window.location.hash = id;
    setRoute(routeFromHash());
  };

  const selectTab = (label: string) => {
    const featuredTool = FEATURED_TOOL_TABS.find(tab => tab.label === label);
    if (featuredTool) { select(featuredTool.id); return; }
    if (label === FREE_TOOLS_TAB) {
      select('free-tools');
      return;
    }
    if (label === FREE_RESOURCES_TAB) {
      select('free-resources');
      return;
    }
    if (label === RECOMMENDED_TAB) {
      select('start');
      return;
    }
    const target = CATEGORIES.find((c) => c.label === label);
    if (target) select(target.calcs[0].id);
  };

  const activeTab = route.legal ? undefined : route.home ? RECOMMENDED_TAB
    : tool || route.library === 'tools' ? (FEATURED_TOOL_TABS.find(tab => tab.id === tool?.id)?.label ?? FREE_TOOLS_TAB)
    : resource || route.library === 'resources' ? FREE_RESOURCES_TAB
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
    <nav aria-labelledby="more-calculators" className="ea-catalogue">
      <h2 id="more-calculators" className="mb-3">More calculators</h2>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => <Chip key={chip.id} chip={chip} onSelect={select} />)}
      </div>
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

      <main className={'ea-main flex flex-col gap-6' + (tool || resource ? ' ea-free-detail' : '')}>
        {(tool || resource) && <a className="ea-back-link" href={tool ? '#free-tools' : '#free-resources'}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to {tool ? FREE_TOOLS_TAB : FREE_RESOURCES_TAB}
        </a>}

        {route.legal ? (
          <LegalPage key={route.legal} page={route.legal} />
        ) : route.home ? (
          <OffersHome onFreeTools={() => selectTab(FREE_TOOLS_TAB)} />
        ) : route.library ? (
          <FreeCatalogue key={route.library} kind={route.library} />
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
          ) : tool.kind === 'landing-page-check' ? (
            <LandingPageCheck key={tool.id} />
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
          ) : tool.kind === 'outbound-app' ? (
            <LeadStudioTool key={tool.id} />
          ) : (
            <ExtractTool key={tool.id} tool={tool} />
          )
        ) : (
          <CalcView
            key={calc.id}
            calc={calc}
            shareUrl={shareUrl}
            moreCalculators={route.calc ? chipNav : null}
          />
        )}
      </main>

      <footer className="ea-footer">
        <div className="ea-footer-inner flex flex-wrap justify-between gap-3">
          <p>Calculators provide estimates. Efficient Ads may earn a commission from referral links at no extra cost to you.</p>
          <nav aria-label="Site information" className="flex flex-wrap gap-x-4 gap-y-2">
            {Object.entries(legalLinks).map(([id, label]) => (
              <a key={id} href={'#' + id} className="underline underline-offset-4" aria-current={route.legal === id ? 'page' : undefined}>{label}</a>
            ))}
          </nav>
          {route.home && <a className="underline" href="https://unsplash.com/photos/QckxruozjRg">Photo by Annie Spratt</a>}
        </div>
      </footer>
    </div>
  );
}
