import PrintReport from '@/components/PrintReport';
import { useMemo, useState } from 'react';
import { exportCsv } from '@/lib/fullCsv';
import { formatCount } from '@/lib/format';
import { OVERTURE_COUNTRIES, countryByCode } from '@/lib/overtureCountries';
import {
  MAX_GROUPS,
  scanLeads,
  type LeadRow,
  type LeadScan,
  type ScanProgress,
  type ScanOptions,
} from '@/lib/overtureleads';
import type { ToolDef } from '@/lib/tools';

const SUGGESTIONS = [
  'Restaurant',
  'Dentist',
  'Hotel',
  'Car repair',
  'Beauty salon',
  'Plumber',
  'Lawyer',
  'Gym',
];

const CSV_COLUMNS = [
  'id',
  'name',
  'category',
  'taxonomy',
  'street',
  'city',
  'region',
  'postcode',
  'country',
  'phone',
  'website',
  'email',
  'social',
  'latitude',
  'longitude',
  'confidence',
];

const siteHref = (site: string): string => (/^https?:\/\//i.test(site) ? site : 'https://' + site);

const shortSite = (site: string): string =>
  site.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');

const place = (row: LeadRow): string => [row.city, row.region, row.postcode].filter(Boolean).join(', ');

const slug = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'all';

const describe = (progress: ScanProgress): string => {
  if (progress.phase === 'index') return 'Reading the release index...';
  if (progress.phase === 'headers') {
    return progress.filesDone < progress.filesTotal
      ? 'Reading the file headers (' + progress.filesDone + ' of ' + progress.filesTotal + ')...'
      : 'File headers read.';
  }
  return (
    'Scanned ' +
    progress.groupsDone +
    ' of ' +
    progress.groupsTotal +
    ' row groups \u2014 ' +
    formatCount(progress.matches) +
    ' matches'
  );
};

const cell = (value: string | number | null): string =>
  value === null ? '' : typeof value === 'number' ? String(value) : value;

const TABLE_PREVIEW_ROWS = 250;

export default function OvertureLeads({ tool }: { tool: ToolDef }) {
  const countries = useMemo(
    () => [...OVERTURE_COUNTRIES].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );
  const [countryCode, setCountryCode] = useState('SK');
  const [term, setTerm] = useState('');
  const [city, setCity] = useState('');
  const [contactOnly, setContactOnly] = useState(true);
  const [rows, setRows] = useState<LeadRow[]>([]);
  const [scan, setScan] = useState<LeadScan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [applied, setApplied] = useState<ScanOptions | null>(null);
  const [lastMode, setLastMode] = useState<'new' | 'more'>('new');

  const country = countryByCode(countryCode) ?? countries[0];

  const run = async (mode: 'new' | 'more', termOverride?: string) => {
    if (busy) return;
    const filters = mode === 'more' && applied ? applied : { country, term: termOverride ?? term, city, contactOnly };
    setLastMode(mode);
    setBusy(true);
    setError('');
    setStatus('Reading the release index...');
    try {
      const result = await scanLeads({
        ...filters,
        startGroup: mode === 'more' ? scan?.nextGroup ?? 0 : 0,
        onProgress: (progress) => setStatus(describe(progress)),
      });
      setRows((previous) => {
        if (mode === 'new') return result.rows;
        const seen = new Set(previous.map((row) => row.id || row.name + row.phone));
        return [...previous, ...result.rows.filter((row) => !seen.has(row.id || row.name + row.phone))];
      });
      setScan(result);
      setApplied({ ...filters, release: result.release });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The scan did not finish.');
    } finally {
      setBusy(false);
      setStatus('');
    }
  };

  const pick = (value: string) => {
    setTerm(value);
    void run('new', value);
  };

  const download = async () => {
    if (!applied) return;
    setExporting(true);
    setError('');
    setExportStatus('Starting full export…');
    try {
      const saved = await exportCsv(
        'overture-' + applied.country.code.toLowerCase() + '-' + slug(applied.term) + '-' + Date.now() + '.csv',
        CSV_COLUMNS,
        async (append) => {
          await scanLeads({
            ...applied,
            onProgress: (progress) => setExportStatus(describe(progress)),
            onExportRows: (batch) => append(batch.map((row) => [
                row.id,
                row.name,
                row.category,
                row.taxonomy,
                row.street,
                row.city,
                row.region,
                row.postcode,
                row.country,
                row.phone,
                row.website,
                row.email,
                row.social,
                cell(row.lat),
                cell(row.lon),
                cell(row.confidence),
            ])),
          });
        },
      );
      if (!saved) setExportStatus('');
      else setExportStatus('Full CSV export complete.');
    } catch (err) {
      setExportStatus('');
      setError(err instanceof Error ? err.message : 'The export did not finish.');
    } finally {
      setExporting(false);
    }
  };

  const hasMore =
    Boolean(scan) &&
    (scan?.nextGroup ?? 0) < (scan?.groupsAvailable ?? 0);
  const previewRows = rows.slice(0, TABLE_PREVIEW_ROWS);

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
            Where and what
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-[0.8rem] font-medium text-slate-700">Country</span>
              <select
                value={countryCode}
                onChange={(event) => setCountryCode(event.target.value)}
                className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
                aria-label="Country"
              >
                {countries.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[0.8rem] font-medium text-slate-700">City or postcode (optional)</span>
              <input
                type="text"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') void run('new');
                }}
                placeholder="Bratislava, 811 01"
                className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
                aria-label="City or postcode"
              />
            </label>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void run('new');
              }}
              placeholder="restaurant, dentist, hotel, car repair"
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
              aria-label="Business type"
            />
            <button
              type="button"
              onClick={() => void run('new')}
              disabled={busy}
              className="rounded-md bg-teal-800 px-[18px] py-2.5 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
            >
              {busy ? 'Building...' : 'Build the list'}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => pick(value)}
                disabled={busy}
                className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[0.78rem] font-medium text-slate-700 transition-colors hover:border-teal-800 hover:text-teal-900 disabled:opacity-50"
              >
                {value}
              </button>
            ))}
          </div>

          <label className="mt-3 flex items-start gap-2 text-[0.85rem] leading-snug text-slate-700">
            <input
              type="checkbox"
              checked={contactOnly}
              onChange={(event) => setContactOnly(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-teal-800"
            />
            <span>
              Only rows with a phone, a website or an email
              <span className="text-slate-500"> (what makes a row contactable)</span>
            </span>
          </label>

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

          {applied && (
            <button
              type="button"
              onClick={download}
              disabled={busy || exporting}
              className="rounded-md border border-teal-800 px-[18px] py-2.5 font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
            >
              Download all matches as CSV
            </button>
          )}
            {rows.length > 0 && <PrintReport title="Map lead search report" header={['Business', 'Category', 'Location', 'Phone', 'Website']}
              summary={`${rows.length.toLocaleString()} ${rows.length === 1 ? 'business' : 'businesses'} loaded in this preview.`}
              rows={rows.map((row) => [row.name, row.taxonomy || row.category, place(row), row.phone, row.website])} note="This report contains the loaded preview. Download the CSV for all matches."
              spec={{ id: 'tool-overture-leads', kind: 'tool', query: [applied?.term || term, applied?.city || city, applied?.country.name || country.name].filter(Boolean).join(' · '), resultLabel: 'BUSINESSES IN THIS PREVIEW' }} />}
          {exportStatus && <p role="status">{exportStatus}</p>}
          {scan && rows.length ? (
            <div className="mt-5">
              <p className="m-0 text-[0.9rem] leading-relaxed text-slate-600">
                <span className="font-mono text-[1.05rem] font-semibold text-slate-900">
                  {formatCount(rows.length)}
                </span>{' '}
                businesses
                {term ? <> match &ldquo;{term}&rdquo;</> : null} in {scan.country.name}
                {city ? <> near &ldquo;{city}&rdquo;</> : null}.
              </p>
              <p className="mt-1 text-[0.82rem] leading-relaxed text-slate-500">
                Read {formatCount(scan.rowsScanned)} places from {scan.groupsDone} of{' '}
                {formatCount(scan.groupsAvailable)} row groups
                {scan.sampled
                  ? ' \u2014 an initial sample spread across the country; download the CSV for the full result'
                  : ''}.
              </p>
              {rows.length > TABLE_PREVIEW_ROWS && <p className="mt-1 text-[0.82rem] text-slate-500">
                Showing the first {formatCount(TABLE_PREVIEW_ROWS)} rows here. The CSV export scans every available row group and includes all matches.
              </p>}

              <div className="mt-3 max-h-[30rem] overflow-auto rounded-md border border-slate-200">
                <table className="w-full min-w-[52rem] border-collapse text-[0.85rem]">
                  <thead className="sticky top-0">
                    <tr>
                      {['Business', 'Category', 'City', 'Phone', 'Website', 'Email'].map((heading) => (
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
                    {previewRows.map((row) => (
                      <tr key={row.id || row.name + row.street} className="odd:bg-white even:bg-stone-50/60">
                        <td className="px-2 py-1.5 align-top">
                          <div className="font-medium text-slate-900">{row.name}</div>
                          {row.street ? (
                            <div className="text-[0.75rem] text-slate-500">{row.street}</div>
                          ) : null}
                        </td>
                        <td className="px-2 py-1.5 align-top text-[0.8rem] text-slate-600">
                          {row.taxonomy || row.category || 'not recorded'}
                          <div className="text-[0.75rem] text-slate-400">{place(row)}</div>
                        </td>
                        <td className="px-2 py-1.5 align-top text-[0.8rem] text-slate-600">
                          {row.city || '\u2014'}
                        </td>
                        <td className="px-2 py-1.5 align-top font-mono text-[0.78rem] text-slate-700">
                          {row.phone || <span className="text-slate-400">&mdash;</span>}
                        </td>
                        <td className="px-2 py-1.5 align-top">
                          {row.website ? (
                            <a
                              href={siteHref(row.website)}
                              target="_blank"
                              rel="noreferrer"
                              className="break-all font-mono text-[0.76rem] text-teal-900 underline underline-offset-2"
                            >
                              {shortSite(row.website)}
                            </a>
                          ) : (
                            <span className="text-[0.8rem] text-slate-400">&mdash;</span>
                          )}
                        </td>
                        <td className="px-2 py-1.5 align-top">
                          {row.email ? (
                            <div className="max-w-[16rem] break-all font-mono text-[0.76rem] text-slate-700">
                              {row.email}
                            </div>
                          ) : (
                            <span className="text-[0.8rem] text-slate-400">&mdash;</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                {hasMore ? (
                  <button
                    type="button"
                    onClick={() => void run('more')}
                    disabled={busy}
                    className="text-[0.82rem] font-medium text-teal-900 underline underline-offset-2 disabled:opacity-50"
                  >
                    {busy ? 'Loading...' : 'Scan ' + MAX_GROUPS + ' more row groups'}
                  </button>
                ) : null}
              </div>

              <p className="mt-2 text-[0.8rem] leading-relaxed text-slate-500">
                The CSV keeps every row on this page, with the full address, the social profile, the
                coordinates and the confidence score. Overture lists the same business more than once in
                places, so dedupe on the phone or the website before a campaign.
              </p>
            </div>
          ) : null}

          {scan && !rows.length && !busy && !error ? (
            <p className="mt-4 rounded-md border border-slate-200 bg-stone-50 px-3 py-2.5 text-[0.85rem] text-slate-600">
              No business matched in {scan.country.name}
              {term ? <> for &ldquo;{term}&rdquo;</> : null}. Try a broader word (restaurant, hotel,
              clinic), clear the city, or turn the contact switch off.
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
              How the scan stays small
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              Each parquet file lists the bounding box of every row group in its footer. The page reads
              those footers, keeps only the groups that touch the chosen country, and fetches those few
              megabytes instead of the 12 GB release. Nothing is uploaded and no key is needed.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Before you mail
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              Coverage is patchy: a place can have a phone and no website, or a name and no contact at
              all. The confidence score says how sure Overture is that the place exists. Keep rows with a
              contact field and a score above 0.5, and check a number before you call it.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Need the whole release?
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              The complete 12 GB places table, plus addresses, buildings and roads, is a free download.
            </p>
            <a
              href="#res-overture"
              className="mt-1.5 inline-block text-[0.85rem] font-medium text-teal-900 underline underline-offset-2"
            >
              Open the Overture dataset page
            </a>
          </div>

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">
              Free, no key, no account. A new release lands every month and the page reads the latest one
              from Overture&rsquo;s public bucket.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

