import { useEffect, useMemo, useRef, useState } from 'react';
import CalcView from '@/components/CalcView';
import Home from '@/components/Home';
import BusinessDataTool from '@/components/BusinessDataTool';
import BusinessIntelligence from '@/components/BusinessIntelligence';
import ContractWins from '@/components/ContractWins';
import DomainFinder from '@/components/DomainFinder';
import EmailCheckTool from '@/components/EmailCheckTool';
import ExtractTool from '@/components/ExtractTool';
import HiringPulse from '@/components/HiringPulse';
import LeadCleanTool from '@/components/LeadCleanTool';
import NewCompanies from '@/components/NewCompanies';
import ResourceView from '@/components/ResourceView';
import { CALCS, CATEGORIES, getCategory, getCalc } from '@/lib/calculators';
import { RESOURCES, getResource } from '@/lib/resources';
import { TOOLS, getTool } from '@/lib/tools';

const TOOLS_TAB = 'Free Tools';
const RESOURCES_TAB = 'Free Resources';

interface Route {
  home?: boolean;
  calc: string | null;
  tool: string | null;
  resource: string | null;
}

function routeFromHash(): Route {
  const h = window.location.hash.replace('#', '');
  if (!h || h === 'home') return { home: true, calc: null, tool: null, resource: null };
  if (getTool(h)) return { calc: null, tool: h, resource: null };
  if (getResource(h)) return { calc: null, tool: null, resource: h };
  return { calc: CALCS.some((c) => c.id === h) ? h : CALCS[0].id, tool: null, resource: null };
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash);
  const [showChoices, setShowChoices] = useState(false);
  const typeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onHash = () => { setRoute(routeFromHash()); setShowChoices(false); window.scrollTo(0, 0); };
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

  const tabs = useMemo(
    () => [
      ...CATEGORIES.map((c) => ({ label: c.label, count: c.calcs.length })),
      { label: TOOLS_TAB, count: TOOLS.length },
      { label: RESOURCES_TAB, count: RESOURCES.length },
    ],
    [],
  );

  const shareUrl = `${window.location.origin}${window.location.pathname}#${calc.id}`;

  const chips = useMemo(() => {
    if (tool) return TOOLS.map((t) => ({ id: t.id, name: t.name, blurb: t.blurb, active: t.id === tool.id }));
    if (resource)
      return RESOURCES.map((r) => ({ id: r.id, name: r.name, blurb: r.blurb, active: r.id === resource.id }));
    return category.calcs.map((c) => ({ id: c.id, name: c.name, blurb: c.blurb, active: c.id === calc.id }));
  }, [tool, resource, category, calc]);

  const select = (id: string) => {
    window.location.hash = id;
    setRoute(routeFromHash());
    setShowChoices(false);
    window.scrollTo(0, 0);
  };

  const selectTab = (label: string) => {
    if (label === TOOLS_TAB) {
      select(TOOLS[0].id);
      return;
    }
    if (label === RESOURCES_TAB) {
      select(RESOURCES[0].id);
      return;
    }
    const target = CATEGORIES.find((c) => c.label === label);
    if (target) select(target.calcs[0].id);
  };

  const activeTab = tool ? TOOLS_TAB : resource ? RESOURCES_TAB : category.label;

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

  return (
    <div className="mx-auto flex min-h-screen max-w-[1040px] flex-col px-4 pb-14">
      <header className="border-b border-slate-200 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={()=>select('home')} className="text-left text-xl font-semibold tracking-tight text-slate-900">Money Leak Calculators <span className="block text-sm font-normal text-slate-600">Free business tools</span></button>
          {!route.home && <button type="button" onClick={()=>select('home')} className="rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold text-teal-900">← Home / all tools</button>}
        </div>
        {!route.home && <nav role="tablist" aria-label="Calculator type" className="mt-3 flex flex-wrap gap-1">
          {tabs.map((tab,index)=><button key={tab.label} ref={node=>{typeRefs.current[index]=node;}} role="tab" type="button" aria-selected={tab.label===activeTab} tabIndex={tab.label===activeTab?0:-1} onClick={()=>{selectTab(tab.label);setShowChoices(true);}} onKeyDown={event=>onTypeKey(event,index)} className={['rounded-md px-3 py-2 text-sm font-medium',tab.label===activeTab?'bg-teal-800 text-white':'text-slate-700 hover:bg-slate-200'].join(' ')}>{tab.label}</button>)}
        </nav>}
      </header>

      <main className="flex flex-col gap-6 pt-6">
        {route.home ? <Home select={select} /> : <>
        <button type="button" aria-expanded={showChoices} onClick={()=>setShowChoices(v=>!v)} className="self-start rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold text-teal-900">{showChoices ? "Hide related tools" : "Choose another tool in this group"}</button>
        {showChoices && <nav
          aria-label={tool ? 'Free tools' : resource ? 'Free resources to download' : `${category.label} calculators`}
          className="flex flex-wrap gap-2"
        >
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => select(chip.id)}
              aria-current={chip.active ? 'page' : undefined}
              title={chip.blurb}
              className={[
                'rounded-md border px-3.5 py-2 text-[0.95rem] font-medium transition-colors',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800',
                chip.active
                  ? 'border-teal-800 bg-teal-800 text-white'
                  : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900',
              ].join(' ')}
            >
              {chip.name}
            </button>
          ))}
        </nav>}

        {resource ? (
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
          ) : tool.kind === 'domains' ? (
            <DomainFinder key={tool.id} tool={tool} />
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
        </>}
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
