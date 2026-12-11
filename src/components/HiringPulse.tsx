import PrintReport from '@/components/PrintReport';
import { useEffect, useMemo, useState } from 'react';
import { downloadCsv } from '@/lib/docread';
import {
  HIRING,
  fetchText,
  parseHiring,
  parseTech,
  pct,
  type HiringRow,
  type TechRow,
} from '@/lib/datasets';
import { formatCount } from '@/lib/format';
import type { ToolDef } from '@/lib/tools';

type Sort = 'added' | 'open' | 'salary' | 'name';

const SORTS: { value: Sort; label: string }[] = [
  { value: 'added', label: 'Most jobs added' },
  { value: 'open', label: 'Most open jobs' },
  { value: 'salary', label: 'Highest median salary' },
  { value: 'name', label: 'Company name' },
];

const PAGE = 25;

const salary = (value: number | null): string =>
  value === null ? '--' : '$' + value.toLocaleString('en-US');

export default function HiringPulse({ tool }: { tool: ToolDef }) {
  const [rows, setRows] = useState<HiringRow[] | null>(null);
  const [tech, setTech] = useState<TechRow[]>([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [week, setWeek] = useState('');
  const [sort, setSort] = useState<Sort>('added');
  const [minOpen, setMinOpen] = useState('');
  const [visible, setVisible] = useState(PAGE);

  useEffect(() => {
    let live = true;
    Promise.all([fetchText(HIRING.company), fetchText(HIRING.tech)])
      .then(([companyText, techText]) => {
        if (!live) return;
        setRows(parseHiring(companyText));
        setTech(parseTech(techText));
      })
      .catch((err: unknown) => {
        if (live) setError(err instanceof Error ? err.message : 'The dataset did not answer.');
      });
    return () => {
      live = false;
    };
  }, []);

  const weeks = useMemo(() => {
    if (!rows) return [];
    return Array.from(new Set(rows.map((row) => row.week))).sort().reverse();
  }, [rows]);

  const activeWeek = week || weeks[0] || '';

  const filtered = useMemo(() => {
    if (!rows) return [];
    const term = query.trim().toLowerCase();
    const floor = Number(minOpen) || 0;
    const list = rows.filter((row) => {
      if (row.week !== activeWeek) return false;
      if ((row.open ?? 0) < floor) return false;
      if (!term) return true;
      return (
        row.company.toLowerCase().includes(term) ||
        row.departments.some((department) => department.toLowerCase().includes(term))
      );
    });
    list.sort((a, b) => {
      if (sort === 'name') return a.company.localeCompare(b.company);
      if (sort === 'open') return (b.open ?? -1) - (a.open ?? -1);
      if (sort === 'salary') return (b.salary ?? -1) - (a.salary ?? -1);
      return (b.added ?? -1) - (a.added ?? -1);
    });
    return list;
  }, [rows, query, activeWeek, sort, minOpen]);

  const totals = useMemo(() => {
    const open = filtered.reduce((sum, row) => sum + (row.open ?? 0), 0);
    const added = filtered.reduce((sum, row) => sum + (row.added ?? 0), 0);
    const closed = filtered.reduce((sum, row) => sum + (row.closed ?? 0), 0);
    return { open, added, closed };
  }, [filtered]);

  const movers = useMemo(() => {
    const list = tech.filter((row) => row.week === activeWeek);
    const withChange = list.some((row) => row.change !== null);
    list.sort((a, b) =>
      withChange ? (b.change ?? -Infinity) - (a.change ?? -Infinity) : (b.jobs ?? 0) - (a.jobs ?? 0),
    );
    return list.slice(0, 6);
  }, [tech, activeWeek]);

  const shown = filtered.slice(0, visible);

  const download = () => {
    downloadCsv(
      'hiring-' + activeWeek + '-' + Date.now() + '.csv',
      ['week', 'company', 'ats', 'open_jobs', 'new_jobs', 'closed_jobs', 'remote_share', 'median_annual_salary_usd', 'top_departments', 'countries'],
      filtered.map((row) => [
        row.week,
        row.company,
        row.ats,
        row.open === null ? '' : String(row.open),
        row.added === null ? '' : String(row.added),
        row.closed === null ? '' : String(row.closed),
        row.remote === null ? '' : row.remote.toFixed(2),
        row.salary === null ? '' : String(row.salary),
        row.departments.join('; '),
        row.countries === null ? '' : String(row.countries),
      ]),
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <header className="max-w-[62ch]">
        <p className="m-0 mb-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
          Free tool &middot; {tool.name}
        </p>
        <h2 className="text-balance text-[clamp(1.5rem,4.2vw,2.1rem)] font-semibold leading-[1.15] text-slate-900">
          {tool.title}
        </h2>
        <p className="mt-2 text-[1rem] leading-relaxed text-slate-600">{tool.intro}</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Who is hiring, and for what
          </h3>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisible(PAGE);
              }}
              placeholder="Company or department, e.g. Anthropic, Sales"
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
              aria-label="Company or department"
            />
            <select
              value={activeWeek}
              onChange={(event) => {
                setWeek(event.target.value);
                setVisible(PAGE);
              }}
              aria-label="Week"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
            >
              {weeks.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              aria-label="Sort by"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2 text-[0.9rem] text-slate-900 outline-none focus:border-teal-800"
            >
              {SORTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-[0.88rem] text-slate-600">
              At least
              <input
                type="number"
                min={0}
                value={minOpen}
                onChange={(event) => setMinOpen(event.target.value)}
                placeholder="0"
                className="w-20 rounded-md border border-slate-300 bg-stone-50 px-2 py-1.5 text-[0.9rem] text-slate-900 outline-none focus:border-teal-800"
                aria-label="Minimum open jobs"
              />
              open roles
            </label>
            {filtered.length ? (
              <div className="ea-report-actions">
              <button
                type="button"
                onClick={download}
                className="rounded-md border border-teal-800 px-[18px] py-2 font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
              >
                Download CSV
              </button>
              <PrintReport title={tool.title} header={['Week', 'Company', 'Open jobs', 'New jobs', 'Departments']}
                rows={shown.map((row) => [row.week, row.company, String(row.open ?? ''), String(row.added ?? ''), row.departments.join('; ')])}
                summary={formatCount(totals.open) + ' open roles reported across ' + formatCount(filtered.length) + ' matching hiring records'} note="This report contains the loaded preview. Download the CSV for all filtered rows." />
              </div>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
              <p className="m-0 text-[0.85rem] text-red-900">{error}</p>
            </div>
          ) : null}

          {!rows && !error ? (
            <p className="mt-4 text-[0.9rem] text-slate-500">Reading the weekly index...</p>
          ) : null}

          {rows ? (
            <>
              <p className="m-0 mt-4 text-[0.85rem] text-slate-600">
                <span className="font-mono text-[0.8rem] text-slate-900">{formatCount(filtered.length)}</span>{' '}
                companies in {activeWeek} &middot;{' '}
                <span className="font-mono text-[0.8rem] text-slate-900">{formatCount(totals.open)}</span> open roles
                &middot; {totals.added} added &middot; {totals.closed} closed
              </p>

              <div className="mt-3 max-h-[26rem] overflow-auto rounded-md border border-slate-200">
                <table className="w-full table-fixed border-collapse text-[0.85rem]">
                  <colgroup>
                    <col className="w-[24%]" />
                    <col className="w-[8%]" />
                    <col className="w-[8%]" />
                    <col className="w-[10%]" />
                    <col className="w-[14%]" />
                    <col className="w-[36%]" />
                  </colgroup>
                  <thead className="sticky top-0">
                    <tr>
                      {['Company', 'Open', 'Added', 'Remote', 'Salary', 'Departments'].map((label) => (
                        <th
                          key={label}
                          className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((row) => (
                      <tr key={row.week + row.company} className="odd:bg-white even:bg-stone-50/60">
                        <td className="px-2 py-1.5 font-medium text-slate-900">
                          <div className="truncate">{row.company}</div>
                          <div className="font-mono text-[0.64rem] uppercase tracking-wide text-slate-400">
                            {row.ats}
                          </div>
                        </td>
                        <td className="px-2 py-1.5 font-mono text-[0.8rem] text-slate-900">{row.open ?? '--'}</td>
                        <td className="px-2 py-1.5 font-mono text-[0.8rem] text-teal-900">
                          {row.added === null ? '--' : row.added > 0 ? '+' + row.added : row.added}
                        </td>
                        <td className="px-2 py-1.5 text-[0.8rem] text-slate-600">{pct(row.remote)}</td>
                        <td className="px-2 py-1.5 font-mono text-[0.78rem] text-slate-600">
                          {salary(row.salary)}
                        </td>
                        <td className="truncate px-2 py-1.5 text-[0.78rem] text-slate-600" title={row.departments.join(' · ')}>
                          {row.departments.slice(0, 2).join(' · ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filtered.length > visible ? (
                <button
                  type="button"
                  onClick={() => setVisible(visible + PAGE)}
                  className="mt-2 text-[0.82rem] font-medium text-teal-900 underline underline-offset-2"
                >
                  Show 25 more
                </button>
              ) : null}

              {movers.length ? (
                <div className="mt-6 border-t border-slate-200 pt-4">
                  <h4 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    What the job ads ask for in {activeWeek}
                  </h4>
                  <ul className="mt-2 flex list-none flex-col gap-1.5 p-0">
                    {movers.map((row) => (
                      <li key={row.technology} className="flex items-baseline justify-between gap-3 text-[0.86rem]">
                        <span className="text-slate-800">{row.technology}</span>
                        <span className="font-mono text-[0.78rem] text-slate-500">
                          {formatCount(row.jobs ?? 0)} ads
                          {row.change !== null ? (
                            <span className={row.change >= 0 ? 'ml-2 text-teal-900' : 'ml-2 text-red-800'}>
                              {row.change > 0 ? '+' : ''}
                              {row.change}
                            </span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <p className="mt-3 text-[0.8rem] leading-relaxed text-slate-500">
                Counts come from the public Greenhouse and Lever job boards, read every Tuesday for a fixed panel of
                companies. Aggregated counts only, no job descriptions.
              </p>
            </>
          ) : null}
        </section>

        <aside className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-[9rem]">
          <div>
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              What comes back
            </h3>
            <ul className="mt-2 flex list-none flex-col gap-2 p-0">
              {tool.outputs.map((output) => (
                <li key={output} className="flex gap-2 text-[0.9rem] text-slate-700">
                  <span aria-hidden className="text-teal-800">
                    &bull;
                  </span>
                  {output}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              What it cannot tell you
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              A company that is hiring is not necessarily buying. Treat a jump in open roles as a reason to look, then
              check the company site, the news and the person before you write.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">
              Source:{' '}
              <a
                href={HIRING.page}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-teal-900 underline underline-offset-2"
              >
                Weekly Tech Hiring Index
              </a>
              , CC BY 4.0, refreshed weekly. Free, no key, no account.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
