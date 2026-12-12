import PrintReport from '@/components/PrintReport';
import { useState } from 'react';
import { exportCsv } from '@/lib/fullCsv';
import { SITE, searchDomains, type DomainRow } from '@/lib/dnsniffer';
import { daysSince, formatCount, shortDate } from '@/lib/format';
import type { ToolDef } from '@/lib/tools';

const TLDS = ['', 'com', 'co.uk', 'org', 'net', 'io', 'co', 'ai', 'de'];

const issuer = (row: DomainRow): string => {
  const org = row.cert_issuer?.organization?.trim();
  const name = row.cert_issuer?.name?.trim();
  if (!org && !name) return 'no certificate seen';
  return [org, name].filter(Boolean).join(' ');
};

const firstSeen = (row: DomainRow): string | null => row.in_zone_file_at ?? row.cert_valid_from ?? row.cert_last_seen;

export default function DomainFinder({ tool }: { tool: ToolDef }) {
  const [query, setQuery] = useState('');
  const [tld, setTld] = useState('');
  const [rows, setRows] = useState<DomainRow[]>([]);
  const [total, setTotal] = useState(0);
  const [cursor, setCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState('');
  const [searchedTld, setSearchedTld] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');

  const run = async (next?: string) => {
    const term = next ? searched : query.trim();
    const zone = next ? searchedTld : tld;
    if (term.length < 3 || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await searchDomains({ query: term, tld: zone || undefined, cursor: next ?? null, limit: 25 });
      setRows(next ? [...rows, ...result.rows] : result.rows);
      setTotal(result.total);
      setCursor(result.cursor);
      setSearched(term);
      setSearchedTld(zone);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The search did not answer.');
    } finally {
      setBusy(false);
    }
  };

  const download = async () => {
    setExporting(true);
    setError('');
    setExportStatus('Starting full export…');
    try {
      const saved = await exportCsv(
        'domains-' + searched.replace(/[^a-z0-9.-]+/gi, '-') + '-' + Date.now() + '.csv',
        ['domain', 'tld', 'certificate_issuer', 'cert_expires', 'first_seen'],
        async (append) => {
          let count = 0;
          let next: string | null = null;
          const cursors = new Set<string>();
          do {
            const result = await searchDomains({ query: searched, tld: searchedTld || undefined, cursor: next, limit: 100 });
            if (result.cursor && cursors.has(result.cursor)) throw new Error('The domain index repeated a page. Export stopped.');
            await append(result.rows.map((row) => [
              row.name, row.tld, issuer(row), shortDate(row.cert_expires_at), shortDate(firstSeen(row)),
            ]));
            count += result.rows.length;
            next = result.cursor;
            if (next) cursors.add(next);
            else if (count < result.total) throw new Error('The domain index ended before returning all matches.');
            setExportStatus('Exported ' + formatCount(count) + ' rows');
          } while (next);
        },
      );
      if (!saved) setExportStatus('');
      else setExportStatus((message) => message + ' · complete');
    } catch (err) {
      setExportStatus('');
      setError(err instanceof Error ? err.message : 'The export did not finish.');
    } finally {
      setExporting(false);
    }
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

      {exportStatus && <p role="status">{exportStatus}</p>}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
            The word in the domain
          </h3>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') run();
              }}
              placeholder="dental, roofing, clinic, solar"
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
              aria-label="Word to look for in a domain"
            />
            <select
              value={tld}
              onChange={(e) => setTld(e.target.value)}
              aria-label="Top level domain"
              className="rounded-md border border-slate-300 bg-stone-50 px-3 py-2.5 text-[0.95rem] text-slate-900 outline-none focus:border-teal-800"
            >
              {TLDS.map((item) => (
                <option key={item || 'any'} value={item}>
                  {item ? '.' + item : 'Any TLD'}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => run()}
              disabled={busy || query.trim().length < 3}
              className="rounded-md bg-teal-800 px-[18px] py-2.5 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
            >
              {busy ? 'Searching...' : 'Search domains'}
            </button>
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
            {rows.length > 0 && <PrintReport title="Domain search report" header={['Domain', 'TLD', 'Certificate issuer', 'First seen']}
              summary={`${rows.length.toLocaleString()} domains loaded in this preview.`}
              rows={rows.map((row) => [row.name, row.tld, issuer(row), shortDate(firstSeen(row))])} note="This report contains the loaded preview. Download the CSV for all matches."
              spec={{ id: 'tool-domains', kind: 'tool', query: [searched, searchedTld && `.${searchedTld}`].filter(Boolean).join(' · '), resultLabel: 'DOMAINS IN THIS PREVIEW' }} />}
            {rows.length ? (
              <a
                href={SITE + '/?q=' + encodeURIComponent(searched)}
                target="_blank"
                rel="noreferrer"
                className="text-[0.85rem] font-medium text-teal-900 underline underline-offset-2"
              >
                Open on DNSniffer
              </a>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
              <p className="m-0 text-[0.85rem] text-red-900">{error}</p>
            </div>
          ) : null}

          {rows.length ? (
            <div className="mt-5">
              <p className="m-0 text-[0.85rem] text-slate-600">
                <span className="font-mono text-[0.8rem] text-slate-900">{formatCount(total)}</span> registered
                names contain &ldquo;{searched}&rdquo;{tld ? ' on .' + tld : ''}. Showing {rows.length}.
              </p>

              <div className="mt-3 max-h-[28rem] overflow-auto rounded-md border border-slate-200">
                <table className="w-full border-collapse text-[0.85rem]">
                  <thead className="sticky top-0">
                    <tr>
                      <th className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700">
                        Domain
                      </th>
                      <th className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700">
                        Certificate
                      </th>
                      <th className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700">
                        First seen
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => {
                      const seen = firstSeen(row);
                      const age = daysSince(seen);
                      return (
                        <tr key={row.name} className="odd:bg-white even:bg-stone-50/60">
                          <td className="px-2 py-1.5 font-mono text-[0.8rem] text-slate-900">
                            {row.name}
                            {age !== null && age <= 30 ? (
                              <span className="ml-2 rounded bg-teal-800/10 px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-wide text-teal-900">
                                new
                              </span>
                            ) : null}
                          </td>
                          <td className="px-2 py-1.5 text-[0.8rem] text-slate-600">
                            {issuer(row)}
                            {row.cert_expires_at ? (
                              <span className="text-slate-400"> &middot; to {shortDate(row.cert_expires_at)}</span>
                            ) : null}
                          </td>
                          <td className="px-2 py-1.5 font-mono text-[0.78rem] text-slate-500">
                            {shortDate(seen) || 'not recorded'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {cursor ? (
                <button
                  type="button"
                  onClick={() => run(cursor)}
                  disabled={busy}
                  className="mt-2 text-[0.82rem] font-medium text-teal-900 underline underline-offset-2 disabled:opacity-50"
                >
                  {busy ? 'Loading...' : 'Show 25 more'}
                </button>
              ) : null}

              <p className="mt-2 text-[0.8rem] leading-relaxed text-slate-500">
                Names come from zone files and certificate logs, so a domain that never got a certificate can still
                be a live business. The search goes straight from this tab to DNSniffer.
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
              What it cannot tell you
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              A registered name is not a company and not a decision maker. Use it to find the site, then read the
              site for the business name, the phone and the person. For businesses with addresses already attached,
              the Overture list is the better start.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">Free, no key, no account. We are not an affiliate of DNSniffer.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
