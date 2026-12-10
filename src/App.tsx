import { useEffect, useMemo, useRef, useState } from 'react';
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
import { OFFERS } from '@/lib/offers';
import { TOOLS, getTool } from '@/lib/tools';
import { resourceLabel, toolLabel } from '@/lib/labels';

const FREE_TAB = 'Free Tools & Data';
/** Tools with enough reach to sit in the top bar, not inside Free Tools. */
const TOOL_TABS = ['tool-domains', 'tool-tech-filter', 'tool-overture-leads'];
const toolTabLabel = (id: string): string => {
  const found = getTool(id);
  return found ? toolLabel(found) : id;
};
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
    const onHash = () => setRoute(routeFromHash());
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

  const freeTools = useMemo(() => TOOLS.filter((t) => !TOOL_TABS.includes(t.id)), []);

  const tabs = useMemo<{ label: string; count?: number }[]>(
    () => [
      ...CATEGORIES.map((c) => ({ label: c.label, count: c.calcs.length })),
      ...TOOL_TABS.map((id) => ({ label: toolTabLabel(id) })),
      { label: FREE_TAB, count: freeTools.length + RESOURCES.length },
    ],
    [freeTools],
  );

  const shareUrl = `${window.location.origin}${window.location.pathname}#${calc.id}`;

  const viewCategory = useMemo(
    () =>
      route.home
        ? CATEGORIES.find((c) => c.label === RECOMMENDED_TAB) ?? CATEGORIES[0]
        : category,
    [route.home, category],
  );

  const chips = useMemo<ChipDef[]>(() => {
    if (tool && TOOL_TABS.includes(tool.id)) return [];
    if (tool || resource)
      return [
        ...freeTools.map((t) => ({
          id: t.id,
          label: toolLabel(t),
          hint: `${t.name} ? ${t.blurb}`,
          active: t.id === tool?.id,
        })),
        ...RESOURCES.map((r) => ({
          id: r.id,
          label: resourceLabel(r),
          hint: `${r.name} ? ${r.blurb}`,
          active: r.id === resource?.id,
        })),
      ];
    return viewCategory.calcs.map((c) => ({
      id: c.id,
      label: c.name,
      hint: c.blurb,
      active: c.id === calc.id && !route.home,
    }));
  }, [tool, resource, viewCategory, calc, route.home, freeTools]);

  const freeGroups = useMemo(() => {
    if (!(tool || resource)) return null;
    if (tool && TOOL_TABS.includes(tool.id)) return null;
    return [
      {
        label: 'Free tools',
        items: freeTools.map((t) => ({
          id: t.id,
          label: toolLabel(t),
          hint: `${t.name} ? ${t.blurb}`,
          active: t.id === tool?.id,
        })),
      },
      {
        label: 'Datasets to download',
        items: RESOURCES.map((r) => ({
          id: r.id,
          label: resourceLabel(r),
          hint: `${r.name} ? ${r.blurb}`,
          active: r.id === resource?.id,
        })),
      },
    ];
  }, [tool, resource, freeTools]);

  const select = (id: string) => {
    window.location.hash = id;
    setRoute(routeFromHash());
  };

  const selectTab = (label: string) => {
    const toolTab = TOOL_TABS.find((id) => toolTabLabel(id) === label);
    if (toolTab) {
      select(toolTab);
      return;
    }
    if (label === FREE_TAB) {
      select(freeTools[0].id);
      return;
    }
    if (label === RECOMMENDED_TAB) {
      select('start');
      return;
    }
    const target = CATEGORIES.find((c) => c.label === label);
    if (target) select(target.calcs[0].id);
  };

  const activeTab = route.home
    ? RECOMMENDED_TAB
    : tool && TOOL_TABS.includes(tool.id)
      ? toolTabLabel(tool.id)
      : tool || resource
        ? FREE_TAB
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
    <nav aria-label={`${viewCategory.label} calculators`} className="grid gap-2 md:grid-cols-2">
      {chips.map((chip) => (
        <Chip key={chip.id} chip={chip} onSelect={select} block />
      ))}
    </nav>
  ) : null;

  return (
    <div className="mx-auto flex min-h-screen max-w-[1040px] flex-col px-4 pb-14">
      <header className="sticky top-0 z-20 -mx-4 border-b border-slate-200 bg-stone-100/95 px-4 pt-6 backdrop-blur">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="m-0 text-[1.05rem] font-semibold tracking-tight text-slate-900">
            Efficient Ads
          </h1>
          <p className="m-0 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-slate-500">
            {OFFERS.length} offers &middot; {CALCS.length} calculators &middot; {TOOLS.length} free tools &middot;{' '}
            {RESOURCES.length} datasets to download
          </p>
        </div>

        <nav
          role="tablist"
          aria-label="What you want to do"
          className="mt-3 flex flex-wrap gap-1.5"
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
                className={[
                  'flex flex-none items-center gap-2 whitespace-nowrap rounded-md border px-3 py-1.5 text-[0.88rem] font-medium transition-colors',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800',
                  isActive
                    ? 'border-teal-800 bg-teal-800 text-white'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900',
                ].join(' ')}
              >
                {tab.label}
                {tab.count === undefined ? null : (
                  <span
                    className={[
                      'rounded-full px-1.5 py-0.5 font-mono text-[0.68rem] tabular-nums',
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 text-slate-600',
                    ].join(' ')}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex flex-col gap-6 pt-6">
        {freeGroups ? (
          <div className="flex flex-col gap-4">
            {freeGroups.map((group) => (
              <nav key={group.label} aria-label={group.label} className="flex flex-col gap-2">
                <p className="m-0 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate-500">
                  {group.label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((chip) => (
                    <Chip key={chip.id} chip={chip} onSelect={select} />
                  ))}
                </div>
              </nav>
            ))}
          </div>
        ) : null}

        {route.home || freeGroups ? null : chipNav}

        {route.home ? (
          <OffersHome onOpen={select} chips={chipNav} />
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

      <footer className="mt-10 border-t border-slate-200 pt-4">
        <p className="m-0 max-w-[62ch] text-[0.85rem] leading-relaxed text-slate-500">
          Results are estimates built from the numbers you enter. They show
          where money may be leaking, not a guaranteed outcome. Buttons marked
          with a referral link may earn a commission at no extra cost to you.
        </p>
      </footer>
    </div>
  );
}
