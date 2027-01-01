import PrintReport from '@/components/PrintReport';
import { useRef, useState } from 'react';
import { exportCsv } from '@/lib/fullCsv';
import { formatCount } from '@/lib/format';
import type { ToolDef } from '@/lib/tools';
import {
  MAX_ROWS,
  PAGE_SIZE,
  TECH_SUGGESTIONS,
  estimateMatches,
  readTechnology,
  type TechRow,
  type TechStep,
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
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [progress, setProgress] = useState<TechStep | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [lastMode, setLastMode] = useState<'new' | 'more'>('new');
  const stopped = useRef(false);

  const finished = !!progress && progress.groupsRead >= progress.groupCount;
  const shown = rows.slice(0, visible);

  const run = async (mode: 'new' | 'more', termOverride?: string) => {
    const term = (termOverride ?? (mode === 'new' ? query : searched)).trim();
    if (term.length < 2 || busy || exporting) return;
    const wanted = mode === 'new' ? PAGE_SIZE : visible + PAGE_SIZE;
    let found = mode === 'new' ? [] : rows;
    let step = mode === 'new' ? null : progress;
    setLastMode(mode);
    setError('');
    setSearched(term);
    setVisible(wanted);
    if (mode === 'new') {
      setRows([]);
      setProgress(null);
      setExportStatus('');
    }
    if (found.length >= wanted) return;
    stopped.current = false;
    setBusy(true);
    setStatus('Opening the technology file…');
    try {
      while (found.length < wanted && !stopped.current && (!step || step.groupsRead < step.groupCount)) {
        step = await readTechnology(term, step?.groupsRead ?? 0);
        found = [...found, ...step.rows];
        setRows(found);
        setProgress(step);
        setStatus('Checked ' + formatCount(step.rowsRead) + ' of ' + formatCount(step.tableRows) + ' websites…');
      }
    } catch {
      setError('The technology file could not be read. Check the connection and press Try again.');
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
    stopped.current = false;
    setExporting(true);
    setError('');
    setExportStatus('Starting the export…');
    try {
      let written = 0;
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
          const write = async (batch: TechRow[], step: TechStep) => {
            await append(batch.map((row) => [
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
            written += batch.length;
            setExportStatus(
              formatCount(written) + ' rows · ' + Math.round((100 * step.groupsRead) / step.groupCount) + '% of the file read',
            );
          };
          let step = progress;
          if (step) await write(rows, step);
          while (!stopped.current && (!step || step.groupsRead < step.groupCount)) {
            step = await readTechnology(searched, step?.groupsRead ?? 0);
            await write(step.rows, step);
          }
        },
      );
      if (!saved) setExportStatus('');
      else setExportStatus((message) => message + (stopped.current ? ' · stopped, rows so far saved' : ' · complete'));
    } catch {
      setExportStatus('');
      setError('The export did not finish. Check the connection and press Download again.');
    } finally {
      setExporting(false);
    }
  };

  const hasMore = (rows.length > visible || !finished) && visible < MAX_ROWS;
  const reachedCap = visible >= MAX_ROWS && (rows.length > visible || !finished);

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
              disabled={busy || exporting || query.trim().length < 2}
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
                disabled={busy || exporting}
                className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[0.78rem] font-medium text-slate-700 transition-colors hover:border-teal-800 hover:text-teal-900 disabled:opacity-50"
              >
                {term}
              </button>
            ))}
          </div>

          {busy && status ? (
            <p role="status" className="mt-3 text-[0.85rem] text-slate-600">
              {status}{' '}
              <button type="button" onClick={() => { stopped.current = true; }} className="font-semibold text-teal-900 underline">
                Stop
              </button>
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

          {progress && rows.length ? (
            <div className="mt-5">
              <p className="m-0 text-[0.9rem] leading-relaxed text-slate-600">
                <span className="font-mono text-[1.05rem] font-semibold text-slate-900">
                  {finished ? '' : 'About '}
                  {formatCount(estimateMatches(rows.length, progress))}
                </span>{' '}
                websites list &ldquo;{searched}&rdquo;.{' '}
                {finished
                  ? 'The whole file was checked.'
                  : 'Estimated from ' + formatCount(rows.length) + ' matches in the first ' + formatCount(progress.rowsRead) + ' websites.'}
              </p>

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
                      {shown.map((row) => (
                          <tr key={row.id} className="odd:bg-white even:bg-stone-50/60">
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
                      ))}
                    </tbody>
                  </table>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                {!exporting ? (
                  <button
                    type="button"
                    onClick={download}
                    disabled={busy}
                    className="rounded-md border border-teal-800 px-[18px] py-2.5 font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
                  >
                    Download all matches as CSV
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => { stopped.current = true; }}
                    className="rounded-md border border-teal-800 px-[18px] py-2.5 font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
                  >
                    Stop and save what is found
                  </button>
                )}
            {shown.length > 0 && <PrintReport title="Technology search report" header={['Domain', 'Business', 'Location', 'Technologies']}
              summary={`${shown.length.toLocaleString()} sites loaded in this preview.`}
              rows={shown.map((row) => [row.host, row.name, place(row), row.technologies])} note="This report contains the loaded preview. Download the CSV for all matches."
              spec={{ id: 'tool-tech-filter', kind: 'tool', query: searched, resultLabel: 'SITES IN THIS PREVIEW' }} />}
                {hasMore ? (
                  <button
                    type="button"
                    onClick={() => void run('more')}
                    disabled={busy || exporting}
                    className="text-[0.82rem] font-medium text-teal-900 underline underline-offset-2 disabled:opacity-50"
                  >
                    {busy ? 'Loading...' : 'Load ' + PAGE_SIZE + ' more'}
                  </button>
                ) : null}
              </div>

              {reachedCap ? (
                <p className="mt-2 text-[0.8rem] leading-relaxed text-slate-500">
                  The on-page list stops at {formatCount(MAX_ROWS)} rows to keep the browser responsive. Download all matches as CSV to export every matching row.
                </p>
              ) : null}

              <p className="mt-2 text-[0.8rem] leading-relaxed text-slate-500">
                A full export reads the whole file, up to about 1.4 GB, so use Wi-Fi or stop it early and keep the rows
                found so far. Names are matched on a whole-word basis, so &ldquo;Commerce&rdquo; does not match
                &ldquo;WooCommerce&rdquo;. A detected tool is an observation, not proof it is still in use.
              </p>
            </div>
          ) : null}

          {progress && !rows.length && !busy && !error ? (
            <p className="mt-4 rounded-md border border-slate-200 bg-stone-50 px-3 py-2.5 text-[0.85rem] text-slate-600">
              No website lists &ldquo;{searched}&rdquo; in the {formatCount(progress.rowsRead)} checked. Check the spelling,
              or try the shorter product name.
            </p>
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
              The page reads the file block by block and stops once it has enough rows to show. The total is projected
              from the websites checked so far, and becomes exact when the whole file has been read. Only websites whose
              technology list names the tool are counted.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Need every row?
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              The whole 18,312,645-row table is a free 1.79 GB parquet download, with emails and phones where they were
              found.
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
              Free, no key, no account. This tab reads the table directly from the public Hugging Face dataset, about
              12 MB for a first search.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
