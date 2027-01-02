import PrintReport from '@/components/PrintReport';
import { useRef, useState } from 'react';
import { exportCsv } from '@/lib/fullCsv';
import { formatCount } from '@/lib/format';
import type { ToolDef } from '@/lib/tools';
import {
  MAX_ROWS,
  PAGE_SIZE,
  TECH_SUGGESTIONS,
  exportTechnology,
  findTechnology,
  type TechPage,
  type TechRow,
} from '@/lib/techfilter';

const siteHref = (host: string): string => (/^https?:\/\//i.test(host) ? host : 'https://' + host);

const category = (row: TechRow): string => row.category || row.basicCategory || 'not recorded';

const place = (row: TechRow): string => [row.locality, row.region, row.country].filter(Boolean).join(', ');

const slug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'technology';

export default function TechFilter({ tool }: { tool: ToolDef }) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const [rows, setRows] = useState<TechRow[]>([]);
  const [page, setPage] = useState<TechPage | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [lastMode, setLastMode] = useState<'new' | 'more'>('new');

  const stopExport = useRef(false);

  const run = async (mode: 'new' | 'more', termOverride?: string) => {
    const term = (termOverride ?? (mode === 'new' ? query : searched)).trim();
    if (term.length < 2 || busy) return;
    setLastMode(mode);
    setBusy(true);
    setError('');
    setStatus('Opening the technology table...');
    try {
      const result = await findTechnology(term, mode === 'new' ? undefined : page?.cursor, (scanned, tableRows) =>
        setStatus('Checked ' + formatCount(scanned) + ' of ' + formatCount(tableRows) + ' businesses...'),
      );
      setRows((previous) => (mode === 'new' ? result.rows : [...previous, ...result.rows]));
      setPage(result);
      setSearched(term);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The search did not answer.');
    } finally {
      setBusy(false);
      setStatus('');
    }
  };

  const pick = (term: string) => {
    setQuery(term);
    void run('new', term);
  };

  const download = async () => {
    stopExport.current = false;
    setExporting(true);
    setError('');
    setExportStatus('Starting full export…');
    let summary = '';
    try {
      const saved = await exportCsv(
        'technology-' + slug(searched) + '-' + Date.now() + '.csv',
        [
          'host',
          'name',
          'basic_category',
          'category',
          'locality',
          'region',
          'country',
          'emails',
          'phones',
          'technologies',
          'popularity_rank',
          'confidence',
          'matched_sites',
        ],
      async (append) => {
        let written = 0;
        const complete = await exportTechnology(
          searched,
          async (found, scanned, tableRows) => {
            await append(found.map((row) => [
              row.host,
              row.name,
              row.basicCategory,
              row.category,
              row.locality,
              row.region,
              row.country,
              row.emails.join('; '),
              row.phones.join('; '),
              row.technologies,
              row.popularityRank === null ? '' : String(row.popularityRank),
              row.confidence === null ? '' : row.confidence.toFixed(3),
              row.matchedSites === null ? '' : String(row.matchedSites),
            ]));
            written += found.length;
            setExportStatus(
              'Exported ' + formatCount(written) + ' rows · checked ' + Math.round((scanned / tableRows) * 100) + '% of the table',
            );
          },
          () => stopExport.current,
        );
        summary = (complete ? 'Complete. Exported ' : 'Stopped early. Exported ') + formatCount(written) + ' rows';
      });
      setExportStatus(saved ? summary : '');
    } catch (err) {
      setExportStatus('');
      setError(err instanceof Error ? err.message : 'The export did not finish.');
    } finally {
      setExporting(false);
    }
  };

  const hasMore = Boolean(page && !page.done) && rows.length < MAX_ROWS;
  const reachedCap = rows.length >= MAX_ROWS && Boolean(page && !page.done);
  const scannedAll = page !== null && page.scanned >= page.tableRows;
  const estimate = page && page.scanned ? Math.round((page.cursor.found / page.scanned) * page.tableRows) : 0;
  const roundTo = estimate >= 10000 ? 1000 : estimate >= 1000 ? 100 : 10;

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

      {exportStatus && <p role="status">{exportStatus}</p>}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
            The technology
          </h3>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void run('new');
              }}
              placeholder="Shopify, Klaviyo, WordPress, HubSpot"
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
              aria-label="Technology to filter the websites by"
            />
            <button
              type="button"
              onClick={() => void run('new')}
              disabled={busy || query.trim().length < 2}
              className="rounded-md bg-teal-800 px-[18px] py-2.5 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
            >
              {busy ? 'Searching...' : 'Search'}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {TECH_SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => pick(term)}
                disabled={busy}
                className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[0.78rem] font-medium text-slate-700 transition-colors hover:border-teal-800 hover:text-teal-900 disabled:opacity-50"
              >
                {term}
              </button>
            ))}
          </div>

          {busy && status ? (
            <p role="status" className="mt-3 text-[0.85rem] text-slate-600">
              {status}
            </p>
          ) : null}

          {error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
              <p className="m-0 text-[0.85rem] text-red-900">{error}</p>
              <button
                type="button"
                onClick={() => void run(lastMode)}
                disabled={busy}
                className="mt-2 text-[0.82rem] font-semibold text-red-900 underline underline-offset-2 disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          ) : null}

          {searched && page ? (
            <div className="mt-5">
              <p className="m-0 text-[0.9rem] leading-relaxed text-slate-600">
                <span className="font-mono text-[1.05rem] font-semibold text-slate-900">
                  {formatCount(page.cursor.found)}
                </span>{' '}
                businesses list &ldquo;{searched}&rdquo; among the {scannedAll ? '' : 'first '}
                {formatCount(page.scanned)} checked.
                {!scannedAll && page.cursor.found >= 20 ? (
                  <>
                    {' '}
                    At that rate, expect roughly {formatCount(Math.round(estimate / roundTo) * roundTo)} in the full table
                    of {formatCount(page.tableRows)}.
                  </>
                ) : null}{' '}
                Showing {formatCount(rows.length)}.
              </p>

              {rows.length ? (
                <div className="mt-3 max-h-[30rem] overflow-auto rounded-md border border-slate-200">
                  <table className="w-full min-w-[54rem] border-collapse text-[0.85rem]">
                    <thead className="sticky top-0">
                      <tr>
                        {['Company', 'Category', 'Country', 'Technologies', 'Email'].map((heading) => (
                          <th
                            key={heading}
                            className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, index) => {
                        return (
                          <tr key={row.host + index} className="odd:bg-white even:bg-stone-50/60">
                            <td className="px-2 py-1.5 align-top">
                              <div className="font-medium text-slate-900">{row.name || row.host}</div>
                              <a
                                href={siteHref(row.host)}
                                target="_blank"
                                rel="noreferrer"
                                className="break-all font-mono text-[0.76rem] text-teal-900 underline underline-offset-2"
                              >
                                {row.host}
                              </a>
                            </td>
                            <td className="px-2 py-1.5 align-top text-[0.8rem] text-slate-600">
                              {category(row)}
                              <div className="text-[0.75rem] text-slate-400">{place(row)}</div>
                            </td>
                            <td className="px-2 py-1.5 align-top font-mono text-[0.78rem] text-slate-500">
                              {row.country || '\u2014'}
                            </td>
                            <td className="px-2 py-1.5 align-top">
                              <div
                                title={row.technologies}
                                className="max-w-[26rem] truncate text-[0.8rem] text-slate-600"
                              >
                                {row.technologies || 'not detected'}
                              </div>
                            </td>
                            <td className="px-2 py-1.5 align-top">
                              {row.emails.length ? (
                                <div className="max-w-[16rem] break-all font-mono text-[0.76rem] text-slate-700">
                                  {row.emails[0]}
                                  {row.emails.length > 1 ? (
                                    <span className="text-slate-400"> +{row.emails.length - 1}</span>
                                  ) : null}
                                </div>
                              ) : (
                                <span className="text-[0.8rem] text-slate-400">no email found</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="mt-3 rounded-md border border-slate-200 bg-stone-50 px-3 py-2.5 text-[0.85rem] text-slate-600">
                  {scannedAll
                    ? 'No business in the table lists this technology. Check the spelling, or try the shorter product name.'
                    : 'No match in the businesses checked so far. Check the spelling, or keep searching the rest of the table.'}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-3">
                {rows.length ? (
                  <button
                    type="button"
                    onClick={download}
                    disabled={busy || exporting}
                    className="rounded-md border border-teal-800 px-[18px] py-2.5 font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
                  >
                    Download all matches as CSV
                  </button>
                ) : null}
                {exporting ? (
                  <button
                    type="button"
                    onClick={() => {
                      stopExport.current = true;
                    }}
                    className="text-[0.82rem] font-medium text-teal-900 underline underline-offset-2"
                  >
                    Stop and save what was found
                  </button>
                ) : null}
            {rows.length > 0 && <PrintReport title="Technology search report" header={['Domain', 'Business', 'Location', 'Technologies']}
              summary={`${rows.length.toLocaleString()} sites loaded in this preview.`}
              rows={rows.map((row) => [row.host, row.name, place(row), row.technologies])} note="This report contains the loaded preview. Download the CSV for all matches."
              spec={{ id: 'tool-tech-filter', kind: 'tool', query: searched, resultLabel: 'SITES IN THIS PREVIEW' }} />}
                {hasMore ? (
                  <button
                    type="button"
                    onClick={() => void run('more')}
                    disabled={busy || exporting}
                    className="text-[0.82rem] font-medium text-teal-900 underline underline-offset-2 disabled:opacity-50"
                  >
                    {busy ? 'Loading...' : rows.length ? 'Load ' + PAGE_SIZE + ' more' : 'Keep searching'}
                  </button>
                ) : null}
              </div>

              {reachedCap ? (
                <p className="mt-2 text-[0.8rem] leading-relaxed text-slate-500">
                  The on-page list stops at {formatCount(MAX_ROWS)} rows to keep the browser responsive. Download all matches as CSV to export every matching row.
                </p>
              ) : null}

              <p className="mt-2 text-[0.8rem] leading-relaxed text-slate-500">
                The technology column is checked on a whole-word basis, so &ldquo;Commerce&rdquo; does not match
                &ldquo;WooCommerce&rdquo;. A detected tool is an observation, not proof it is still in use. The full CSV
                export reads the whole table, over 1 GB, so use a good connection and keep this tab open.
              </p>
            </div>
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
              What the count means
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              Only businesses whose technology list names the software are counted. The page reads the table in blocks
              and stops once it has enough to show, so the full-table figure is an estimate until every block is read.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Need every row?
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              The whole 18,312,645-row table is a free download: 1.79 GB of parquet with emails and phones.
            </p>
            <a
              href="#res-technographics"
              className="mt-1.5 inline-block text-[0.85rem] font-medium text-teal-900 underline underline-offset-2"
            >
              Open the technology dataset
            </a>
          </div>

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">
              Free, no key, no account. This tab reads the public table on Hugging Face directly; a first search
              downloads about 10 MB.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
