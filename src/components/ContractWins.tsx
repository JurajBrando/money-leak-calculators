import PrintReport from '@/components/PrintReport';
import { useEffect, useMemo, useState } from 'react';
import { downloadCsv } from '@/lib/docread';
import { CONTRACTS, fetchText, money, parseContracts, type Contract } from '@/lib/datasets';
import { formatCount } from '@/lib/format';
import type { ToolDef } from '@/lib/tools';

const PAGE = 25;

export default function ContractWins({ tool }: { tool: ToolDef }) {
  const [rows, setRows] = useState<Contract[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState('');
  const [country, setCountry] = useState('');
  const [year, setYear] = useState('');
  const [minValue, setMinValue] = useState('');
  const [visible, setVisible] = useState(PAGE);

  useEffect(() => {
    let live = true;
    fetchText(CONTRACTS.sample)
      .then((text) => {
        if (live) setRows(parseContracts(text));
      })
      .catch((err: unknown) => {
        if (live) setError(err instanceof Error ? err.message : 'The dataset did not answer.');
      });
    return () => {
      live = false;
    };
  }, []);

  const unique = useMemo(() => {
    if (!rows) return [];
    const seen = new Set<string>();
    const list: Contract[] = [];
    for (const row of rows) {
      const key = [row.contractor, row.client, row.value ?? '', row.date].join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(row);
    }
    return list;
  }, [rows]);

  const sectors = useMemo(() => {
    if (!unique.length) return [];
    const counts = new Map<string, number>();
    unique.forEach((row) => {
      if (row.sector) counts.set(row.sector, (counts.get(row.sector) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14);
  }, [unique]);

  const countries = useMemo(() => {
    if (!unique.length) return [];
    const counts = new Map<string, number>();
    unique.forEach((row) => {
      if (row.country) counts.set(row.country, (counts.get(row.country) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14);
  }, [unique]);

  const years = useMemo(() => {
    if (!unique.length) return [];
    return Array.from(new Set(unique.map((row) => row.year).filter(Boolean))).sort().reverse();
  }, [unique]);

  const filtered = useMemo(() => {
    if (!unique.length) return [];
    const term = query.trim().toLowerCase();
    const floor = (Number(minValue) || 0) * 1_000_000;
    const list = unique.filter((row) => {
      if (sector && row.sector !== sector) return false;
      if (country && row.country !== country) return false;
      if (year && row.year !== year) return false;
      if (floor > 0 && (row.value ?? 0) < floor) return false;
      if (!term) return true;
      return (
        row.contractor.toLowerCase().includes(term) ||
        row.client.toLowerCase().includes(term) ||
        row.sector.toLowerCase().includes(term)
      );
    });
    list.sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
    return list;
  }, [unique, query, sector, country, year, minValue]);

  const totals = useMemo(() => {
    const valued = filtered.filter((row) => row.value !== null);
    const sum = valued.reduce((total, row) => total + (row.value ?? 0), 0);
    return { valued: valued.length, sum };
  }, [filtered]);

  const shown = filtered.slice(0, visible);

  const download = () => {
    downloadCsv(
      'contract-wins-' + Date.now() + '.csv',
      ['date', 'contractor', 'contractor_domain', 'contractor_country', 'sector', 'client', 'client_country', 'contract_type', 'value_usd', 'news_source', 'news_url'],
      filtered.map((row) => [
        row.date,
        row.contractor,
        row.domain,
        row.country,
        row.sector,
        row.client,
        row.clientCountry,
        row.type,
        row.value === null ? '' : String(row.value),
        row.newsSource,
        row.newsUrl,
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
            Who won, what they won and for how much
          </h3>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisible(PAGE);
              }}
              placeholder="Contractor or client, e.g. Boeing, Ministry"
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
              aria-label="Contractor or client"
            />
            <select
              value={sector}
              onChange={(event) => {
                setSector(event.target.value);
                setVisible(PAGE);
              }}
              aria-label="Sector"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
            >
              <option value="">Every sector</option>
              {sectors.map(([name, count]) => (
                <option key={name} value={name}>
                  {name} ({count})
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setVisible(PAGE);
              }}
              aria-label="Contractor country"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2 text-[0.9rem] text-slate-900 outline-none focus:border-teal-800"
            >
              <option value="">Every country</option>
              {countries.map(([name, count]) => (
                <option key={name} value={name}>
                  {name} ({count})
                </option>
              ))}
            </select>
            <select
              value={year}
              onChange={(event) => {
                setYear(event.target.value);
                setVisible(PAGE);
              }}
              aria-label="Year"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2 text-[0.9rem] text-slate-900 outline-none focus:border-teal-800"
            >
              <option value="">Every year</option>
              {years.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-[0.88rem] text-slate-600">
              At least
              <input
                type="number"
                min={0}
                value={minValue}
                onChange={(event) => setMinValue(event.target.value)}
                placeholder="0"
                className="w-20 rounded-md border border-slate-300 bg-stone-50 px-2 py-1.5 text-[0.9rem] text-slate-900 outline-none focus:border-teal-800"
                aria-label="Minimum value in millions of dollars"
              />
              million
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
              <PrintReport title={tool.title} header={['Date', 'Contractor', 'Sector', 'Client', 'Value (USD)']}
                rows={shown.map((row) => [row.date, row.contractor, row.sector, row.client, String(row.value ?? '')])}
                summary={filtered.length.toLocaleString() + ' matching contract awards' + (totals.valued ? ' · ' + money(totals.sum) + ' in disclosed value' : '')} note="This report contains the loaded preview. Download the CSV for all filtered rows." />
              </div>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
              <p className="m-0 text-[0.85rem] text-red-900">{error}</p>
            </div>
          ) : null}

          {!rows && !error ? (
            <p className="mt-4 text-[0.9rem] text-slate-500">Reading the 11 MB sample, one moment...</p>
          ) : null}

          {rows ? (
            <>
              <p className="m-0 mt-4 text-[0.85rem] text-slate-600">
                <span className="font-mono text-[0.8rem] text-slate-900">{formatCount(filtered.length)}</span>{' '}
                contracts &middot; {formatCount(totals.valued)} carry a value &middot;{' '}
                <span className="font-mono text-[0.8rem] text-slate-900">{money(totals.sum)}</span> in total
              </p>

              <div className="mt-3 max-h-[26rem] overflow-auto rounded-md border border-slate-200">
                <table className="w-full table-fixed border-collapse text-[0.85rem]">
                  <colgroup>
                    <col className="w-[27%]" />
                    <col className="w-[23%]" />
                    <col className="w-[12%]" />
                    <col className="w-[13%]" />
                    <col className="w-[25%]" />
                  </colgroup>
                  <thead className="sticky top-0">
                    <tr>
                      {['Contractor', 'Client', 'Value', 'Date', 'Sector'].map((label) => (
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
                    {shown.map((row, position) => (
                      <tr key={row.id + position} className="odd:bg-white even:bg-stone-50/60">
                        <td className="px-2 py-1.5 font-medium text-slate-900">
                          <div className="truncate">
                            {row.newsUrl ? (
                              <a
                                href={row.newsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="underline decoration-slate-300 underline-offset-2 hover:decoration-teal-800"
                              >
                                {row.contractor}
                              </a>
                            ) : (
                              row.contractor
                            )}
                          </div>
                          {row.country ? (
                            <div className="truncate font-mono text-[0.64rem] uppercase tracking-wide text-slate-400">
                              {row.country}
                            </div>
                          ) : null}
                        </td>
                        <td className="truncate px-2 py-1.5 text-[0.8rem] text-slate-600">{row.client || '--'}</td>
                        <td className="whitespace-nowrap px-2 py-1.5 pr-3 font-mono text-[0.8rem] text-teal-900">
                          {money(row.value)}
                        </td>
                        <td className="whitespace-nowrap px-2 py-1.5 font-mono text-[0.78rem] text-slate-500">
                          {row.date}
                        </td>
                        <td className="truncate px-2 py-1.5 text-[0.78rem] text-slate-600" title={row.sector}>
                          {row.sector || '--'}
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

              <p className="mt-3 text-[0.8rem] leading-relaxed text-slate-500">
                Every row is a contract reported in the business press, with the sentence it came from one click away.
                A win means money is moving through that company, not that it is buying what you sell.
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
              Read the licence first
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              This sample is CC BY-NC 4.0: free for research and your own outreach, not for reselling as a data
              product. It is a 25% sample of 90,019 contracts, so a missing company does not mean it won nothing.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">
              Source:{' '}
              <a
                href={CONTRACTS.page}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-teal-900 underline underline-offset-2"
              >
                Contract Wins 2019-2026
              </a>
              , 22,576 rows, 2019 to June 2026. Rows that report the same win twice are merged here. Free, no key, no
              account.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
