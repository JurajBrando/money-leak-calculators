import { useEffect, useRef, useState, type FormEvent } from 'react';
import { parseCsv, type Csv } from '@/lib/datasets';
import { downloadCsv } from '@/lib/docread';
import { domainRows, findColumn, lookalikeReport, auditCampaigns } from '@/lib/leadMagnetTools';
import type { ToolDef } from '@/lib/tools';

const inputClass = 'w-full rounded-md border border-slate-300 bg-white p-2 text-slate-900';
const buttonClass = 'rounded-md bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:opacity-50';
const summary = new Intl.NumberFormat();

interface Result extends Csv {
  message: string;
}

function FileField({ label, file, onChange, disabled }: {
  label: string;
  file?: File;
  onChange: (file?: File) => void;
  disabled: boolean;
}) {
  return (
    <label
      className="block rounded-md border border-dashed border-slate-300 p-3"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        if (!disabled) onChange(event.dataTransfer.files[0]);
      }}
    >
      <span className="block font-semibold">{label}</span>
      <input
        type="file"
        accept=".csv,text/csv"
        disabled={disabled}
        onChange={(event) => onChange(event.target.files?.[0])}
        className="mt-1 block w-full text-sm"
      />
      {file && <span className="block break-all text-sm text-slate-600">{file.name}</span>}
    </label>
  );
}

function compare(previous: Csv, current: Csv): Result {
  const prior = domainRows(previous);
  const added = [...domainRows(current)].filter(([domain]) => !prior.has(domain));
  return {
    header: ['new_domain', ...current.header],
    rows: added.map(([domain, records]) => [domain, ...records[0]]),
    message: summary.format(added.length) + ' domains appeared in the newer export.',
  };
}

function checkWarnings(discovered: Csv, warnings: Csv, filename: string): Result {
  const listed = domainRows(warnings);
  const source = findColumn(warnings, ['source', 'warning_source', 'reported_by', 'list', 'publisher']);
  const date = findColumn(warnings, ['reported_at', 'published_at', 'date', 'warning_date', 'first_seen', 'added_at', 'listed_at', 'report_date']);
  const reason = findColumn(discovered, ['match_reason', 'reason', 'evidence']);
  const index = domainRows(discovered);
  let exact = 0;
  const rows = [...index].flatMap(([domain, candidates]) => {
    const why = candidates[0][reason] ?? '';
    const records = listed.get(domain);
    if (!records) return [[domain, 'Candidate only', '', '', why]];
    exact += 1;
    return records.map((row) => [domain, 'Exact warning-list match', row[source]?.trim() || filename, row[date] ?? '', why]);
  });
  rows.sort((a, b) => b[1].localeCompare(a[1]));
  return {
    header: ['candidate_domain', 'warning_status', 'warning_source', 'warning_date', 'match_reason'],
    rows,
    message: summary.format(exact) + ' exact warning-list matches across ' + summary.format(index.size) + ' candidate domains.',
  };
}

export default function LeadMagnetTool({ tool }: { tool: ToolDef }) {
  const brand = tool.id === 'tool-brand-lookalikes';
  const difference = tool.id === 'tool-lookalike-comparison';
  const warning = tool.id === 'tool-fake-shop-warnings';
  const audit = tool.id === 'tool-campaign-tagging';
  const [domain, setDomain] = useState('');
  const [exclusions, setExclusions] = useState('');
  const [first, setFirst] = useState<File>();
  const [second, setSecond] = useState<File>();
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const active = useRef<AbortController>();
  useEffect(() => () => active.current?.abort(), []);

  const run = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError('');
    setResult(undefined);
    setStatus(brand ? 'Searching the public domain index…' : 'Reading files in your browser…');
    try {
      if (brand) {
        const rows = await lookalikeReport(domain, exclusions, (count) => setStatus('Checked ' + summary.format(count) + ' indexed domains…'), controller.signal);
        const cutoff = Date.now() - 7 * 86400000;
        const recent = rows.filter((row) => row[3] === 'Index first seen' && Date.parse(row[2]) >= cutoff).length;
        setResult({
          header: ['candidate_domain', 'match_reason', 'observation_date', 'date_source', 'official_domain', 'source'],
          rows,
          message: summary.format(rows.length) + ' lookalikes found.' + (recent ? ' ' + summary.format(recent) + ' first seen in the last 7 days.' : ''),
        });
      } else if (first) {
        const csv = parseCsv(await first.text());
        if (audit) {
          const rows = auditCampaigns(csv);
          setResult({
            header: ['data_row', 'url', 'issues', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content'],
            rows,
            message: summary.format(rows.length) + ' of ' + summary.format(csv.rows.length) + ' campaign rows need review.',
          });
        } else if (second) {
          const other = parseCsv(await second.text());
          setResult(difference ? compare(csv, other) : checkWarnings(csv, other, second.name));
        }
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'The tool could not complete the check.');
    } finally {
      if (active.current === controller) {
        setBusy(false);
        setStatus('');
      }
    }
  };

  const clearResult = () => {
    setResult(undefined);
    setError('');
  };

  return (
    <article className="mt-6">
      <header className="mb-5">
        <h2 className="text-2xl font-bold text-slate-950">{tool.title}</h2>
        <p className="mt-2 text-slate-600">{tool.intro}</p>
      </header>
      <form onSubmit={run} className="grid max-w-2xl gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        {brand ? (
          <>
            <label className="grid gap-1 font-semibold">
              Official store domain
              <input className={inputClass} required placeholder="example.com" value={domain} disabled={busy}
                onChange={(event) => { setDomain(event.target.value); clearResult(); }} />
            </label>
            <label className="grid gap-1 font-semibold">
              Other domains you own (optional)
              <textarea className={inputClass} placeholder="One domain per line" value={exclusions} disabled={busy}
                onChange={(event) => { setExclusions(event.target.value); clearResult(); }} />
            </label>
            <p className="text-sm text-slate-600">Searches DNSniffer for domains containing your brand spelling. Similar names are candidates for review. Dates describe observations in the source.</p>
          </>
        ) : (
          <>
            <FileField label={audit ? 'Campaign URLs CSV' : difference ? 'Older lookalike CSV' : 'Candidate domains CSV'}
              file={first} disabled={busy} onChange={(file) => { setFirst(file); clearResult(); }} />
            {!audit && <FileField label={warning ? 'Warning-list CSV' : 'Newer lookalike CSV'}
              file={second} disabled={busy} onChange={(file) => { setSecond(file); clearResult(); }} />}
            <p className="text-sm text-slate-600">
              {audit ? 'Include a URL column such as url, campaign_url, or final_url.'
                : warning ? 'Include a domain or URL column in both files. Use source and date columns in the warning list to carry them into the report.'
                : 'Use two exports from the same brand scan. Each file needs a domain or URL column.'} Files stay in your browser.
            </p>
          </>
        )}
        <div className="flex flex-wrap gap-3">
          <button className={buttonClass} disabled={busy || (!brand && (!first || (!audit && !second)))}>
            {brand ? 'Find lookalikes' : difference ? 'Compare exports' : warning ? 'Check warning list' : 'Audit campaign URLs'}
          </button>
          {brand && busy && <button type="button" className="px-3 text-teal-900 underline" onClick={() => active.current?.abort()}>Cancel scan</button>}
        </div>
      </form>
      {status && <p role="status" className="mt-3 text-slate-600">{status}</p>}
      {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
      {result && (
        <section className="mt-5 rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="font-semibold">{result.message}</p>
            <button type="button" className={buttonClass} onClick={() => downloadCsv(tool.id.slice(5) + '.csv', result.header, result.rows)}>
              {audit ? 'Download cleanup CSV' : 'Download full CSV'}
            </button>
          </div>
          {result.rows.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              {result.rows.length > 25 && <p className="mb-2 text-sm text-slate-600">Showing 25 rows. The CSV includes all results.</p>}
              <table className="w-full text-left text-sm">
                <thead><tr>{result.header.map((name, index) => <th key={index} scope="col" className="border-b p-2">{name.replace(/_/g, ' ')}</th>)}</tr></thead>
                <tbody>{result.rows.slice(0, 25).map((row, index) => (
                  <tr key={index}>{result.header.map((_, column) => <td key={column} className="max-w-sm break-all border-b p-2">{row[column]}</td>)}</tr>
                ))}</tbody>
              </table>
            </div>
          )}
          {brand && <p className="mt-4 text-sm">
            <a className="text-teal-900 underline" href="#tool-lookalike-comparison">Compare against a previous scan</a>
            {' · '}
            <a className="text-teal-900 underline" href="#tool-fake-shop-warnings">Check a fake shop warning list</a>
          </p>}
          {audit && <p className="mt-4 text-sm">Once your tags are consistent, <a className="text-teal-900 underline" href="#hyros">explore HYROS ad attribution</a> to see how campaign data can tie back to sales.</p>}
        </section>
      )}
    </article>
  );
}
