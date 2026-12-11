import PrintReport from '@/components/PrintReport';
import { useEffect, useMemo, useState } from 'react';
import { downloadCsv } from '@/lib/docread';
import { NEWCOS, fetchText, parseNewCompanies, type NewCompany } from '@/lib/datasets';
import { formatCount } from '@/lib/format';
import type { ToolDef } from '@/lib/tools';

const SOURCE_NAMES: Record<string, string> = {
  'no-brreg': 'Norway',
  'fi-prh': 'Finland',
  'fr-bodacc': 'France',
  'ee-ariregister': 'Estonia',
};

const PAGE = 25;

export default function NewCompanies({ tool }: { tool: ToolDef }) {
  const [rows, setRows] = useState<NewCompany[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('');
  const [source, setSource] = useState('');
  const [freshOnly, setFreshOnly] = useState(true);
  const [visible, setVisible] = useState(PAGE);

  useEffect(() => {
    let live = true;
    fetchText(NEWCOS.jsonl)
      .then((text) => {
        if (live) setRows(parseNewCompanies(text));
      })
      .catch((err: unknown) => {
        if (live) setError(err instanceof Error ? err.message : 'The dataset did not answer.');
      });
    return () => {
      live = false;
    };
  }, []);

  const newest = useMemo(() => {
    if (!rows) return '';
    return rows.reduce((latest, row) => (row.registered > latest ? row.registered : latest), '');
  }, [rows]);

  const countries = useMemo(() => {
    if (!rows) return [];
    const counts = new Map<string, number>();
    rows.forEach((row) => {
      if (row.country) counts.set(row.country, (counts.get(row.country) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const sources = useMemo(() => {
    if (!rows) return [];
    return Array.from(new Set(rows.map((row) => row.source).filter(Boolean))).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (freshOnly && row.registered !== newest) return false;
      if (country && row.country !== country) return false;
      if (source && row.source !== source) return false;
      if (!term) return true;
      return (
        row.name.toLowerCase().includes(term) ||
        row.industry.toLowerCase().includes(term) ||
        row.city.toLowerCase().includes(term) ||
        row.industryCode.toLowerCase().includes(term)
      );
    });
  }, [rows, query, country, source, freshOnly, newest]);

  const shown = filtered.slice(0, visible);

  const download = () => {
    downloadCsv(
      'new-companies-' + (newest || 'latest') + '-' + Date.now() + '.csv',
      ['name', 'country', 'city', 'region', 'postcode', 'street', 'industry', 'industry_code', 'legal_form', 'registered_on', 'registry', 'status', 'record_url'],
      filtered.map((row) => [
        row.name,
        row.country,
        row.city,
        row.region,
        row.postcode,
        row.street,
        row.industry,
        row.industryCode,
        row.legalForm,
        row.registered,
        row.source,
        row.status,
        row.url,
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
            Businesses registered in the newest filing week
          </h3>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisible(PAGE);
              }}
              placeholder="Name, trade or city"
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
              aria-label="Name, trade or city"
            />
            <select
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setVisible(PAGE);
              }}
              aria-label="Country"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
            >
              <option value="">All countries</option>
              {countries.map(([code, count]) => (
                <option key={code} value={code}>
                  {code} ({count})
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <select
              value={source}
              onChange={(event) => {
                setSource(event.target.value);
                setVisible(PAGE);
              }}
              aria-label="Register"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2 text-[0.9rem] text-slate-900 outline-none focus:border-teal-800"
            >
              <option value="">Every register</option>
              {sources.map((code) => (
                <option key={code} value={code}>
                  {SOURCE_NAMES[code] ?? code}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-2 text-[0.88rem] text-slate-600">
              <input
                type="checkbox"
                checked={freshOnly}
                onChange={(event) => setFreshOnly(event.target.checked)}
                className="h-4 w-4 accent-teal-800"
              />
              Newest week only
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
              <PrintReport title={tool.title} header={['Company', 'Country', 'City', 'Industry', 'Registered on']}
                rows={shown.map((row) => [row.name, row.country, row.city, row.industry, row.registered])}
                summary={filtered.length.toLocaleString() + ' newly registered companies match your filters'} note="This report contains the loaded preview. Download the CSV for all filtered rows." />
              </div>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
              <p className="m-0 text-[0.85rem] text-red-900">{error}</p>
            </div>
          ) : null}

          {!rows && !error ? <p className="mt-4 text-[0.9rem] text-slate-500">Reading the register...</p> : null}

          {rows ? (
            <>
              <p className="m-0 mt-4 text-[0.85rem] text-slate-600">
                <span className="font-mono text-[0.8rem] text-slate-900">{formatCount(filtered.length)}</span>{' '}
                companies &middot; newest filing {newest || 'unknown'} &middot; {formatCount(rows.length)} in the file
              </p>

              <div className="mt-3 max-h-[26rem] overflow-auto rounded-md border border-slate-200">
                <table className="w-full table-fixed border-collapse text-[0.85rem]">
                  <colgroup>
                    <col className="w-[30%]" />
                    <col className="w-[21%]" />
                    <col className="w-[31%]" />
                    <col className="w-[18%]" />
                  </colgroup>
                  <thead className="sticky top-0">
                    <tr>
                      {['Company', 'Where', 'Trade', 'Filed'].map((label) => (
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
                      <tr key={row.url || row.name + row.registered} className="odd:bg-white even:bg-stone-50/60">
                        <td className="px-2 py-1.5 font-medium text-slate-900">
                          <div className="truncate">
                            {row.url ? (
                              <a
                                href={row.url}
                                target="_blank"
                                rel="noreferrer"
                                className="underline decoration-slate-300 underline-offset-2 hover:decoration-teal-800"
                              >
                                {row.name}
                              </a>
                            ) : (
                              row.name
                            )}
                          </div>
                          {row.legalForm ? (
                            <div className="truncate font-mono text-[0.64rem] uppercase tracking-wide text-slate-400">
                              {row.legalForm}
                            </div>
                          ) : null}
                        </td>
                        <td className="truncate px-2 py-1.5 text-[0.8rem] text-slate-600">
                          {[row.city, row.country].filter(Boolean).join(', ')}
                        </td>
                        <td className="truncate px-2 py-1.5 text-[0.8rem] text-slate-600" title={row.industry}>
                          {row.industry || row.industryCode || '--'}
                        </td>
                        <td className="truncate px-2 py-1.5 font-mono text-[0.76rem] text-slate-500">
                          {row.registered}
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
                One filing week from the Norwegian, Finnish, French and Estonian registers. A new registration is a
                company that exists on paper; it may have no site, no staff and no budget yet.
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
              Registers do not publish email addresses or phone numbers. The record link takes you to the official
              entry, where the address and sometimes the contact person are published.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">
              Source:{' '}
              <a
                href={NEWCOS.page}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-teal-900 underline underline-offset-2"
              >
                New company registrations
              </a>
              , refreshed weekly, last filing week 2026-11-06. Free, no key, no account.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
