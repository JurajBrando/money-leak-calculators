import PrintReport from '@/components/PrintReport';
import { trackTool } from '@/lib/toolAnalytics';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import CampaignQrBuilder from './CampaignQrBuilder';
import type { Csv } from '@/lib/datasets';
import { downloadToolCsv, readToolCsv } from '@/lib/toolCsv';
import { domainRows, findColumn, lookalikeReport, matchUploadedLookalikes, repairCampaigns, type CampaignNaming } from '@/lib/leadMagnetTools';
import type { ToolDef } from '@/lib/tools';

import { fieldClass, primaryAction, secondaryAction } from '@/lib/toolUi';

export const inputClass = fieldClass;
export const buttonClass = primaryAction;
const summary = new Intl.NumberFormat();

interface Result extends Csv {
  message: string;
  context?: string;
}

const brandPrintLimit = 7;

function brandEvidenceRank(row: string[]): number {
  if (row[7] === 'Exact warning-list match') return 0;
  if (row[1].includes('Brand with a retail or official term')) return 1;
  if (/One character|Adjacent characters/.test(row[1])) return 2;
  if (row[1].includes('Same brand, different suffix')) return 3;
  return 4;
}

function BrandPrintReport({ result }: { result: Result }) {
  const strongest = [...result.rows].sort((a, b) => brandEvidenceRank(a) - brandEvidenceRank(b)
    || Number(b[6] === 'New in this scan') - Number(a[6] === 'New in this scan')
    || b[2].localeCompare(a[2]) || a[0].localeCompare(b[0]));
  const shorten = (value: string, limit: number) => value.length > limit ? value.slice(0, limit - 1) + '…' : value;
  const rows = strongest.slice(0, brandPrintLimit).map(([domain, reason, date, dateSource, , source, , warning, evidence]) => [
    shorten(domain, 60),
    warning === 'Exact warning-list match' ? warning : reason.split(' · ')[0],
    shorten(warning === 'Exact warning-list match' && evidence ? evidence : source, 60),
    date ? shorten(date.slice(0, 10) + (dateSource ? ' · ' + dateSource : ''), 46) : '—',
  ]);
  const coverage = strongest.length > brandPrintLimit
    ? 'Showing the top ' + brandPrintLimit + ' of ' + strongest.length.toLocaleString() + ' matches on this page. '
    : '';
  return <PrintReport compact title="Brand Protection Report" header={['Domain', 'Why it matters', 'Evidence source', 'Observed']}
    rows={rows} promo={[strongest.length.toLocaleString() + ' domains resemble the brand in this scan.',
      strongest.length ? (result.context?.includes('Warning list:') ? strongest.filter(row => row[7] === 'Exact warning-list match').length + ' exact warning-list matches. Check the sources.' : 'See the matching names and why each was flagged.') : 'Save this scan as a baseline for your next sale.']} summary={result.message} context={result.context?.split(/ · (?:Prior scan|Warning list):/)[0]}
    note={coverage + 'Review the source and verify ownership before taking action.' + (rows.length ? ' Full evidence follows.' : '')}
    spec={{ id: 'tool-brand-lookalikes', kind: 'tool', query: result.context?.replace(/^Store checked:\s*/, '').split(' · ')[0], resultLabel: 'LOOKALIKE DOMAINS TO REVIEW' }}
    appendix={strongest.length > 0 && (
      <section className="ea-report-appendix">
        <h2>Full evidence register</h2>
        <p>{result.context}</p>
        <p>{strongest.length.toLocaleString()} domains, in review order.</p>
        <table>
          <thead><tr>
            <th scope="col">Candidate and official domains</th>
            <th scope="col">Match evidence</th>
            <th scope="col">Observation and source</th>
            <th scope="col">Scan comparison and warnings</th>
          </tr></thead>
          <tbody>{strongest.map(([domain, reason, date, dateSource, official, source, comparison, warning, evidence], i) => (
            <tr key={domain}>
              <td><strong>{i + 1}. {domain}</strong>{official && <div>Official: {official}</div>}</td>
              <td>{reason}</td>
              <td>{[date, dateSource, source].filter(Boolean).join('\n') || '—'}</td>
              <td>{[comparison, warning, evidence].filter(Boolean).join('\n') || '—'}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
    )} />;
}


export function FileField({ label, file, onChange, disabled }: {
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
  const [domainsFile, setDomainsFile] = useState<File>();
  const [naming, setNaming] = useState<CampaignNaming>({ style: 'preserve', source: '', medium: '', campaign: '' });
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
        const header = ['candidate_domain', 'match_reason', 'observation_date', 'date_source', 'official_domain', 'source'];
        const files = await Promise.all([first, second, domainsFile].map((file) => file ? readToolCsv(file) : undefined));
        const [priorFile, warningFile, additional] = files;
        const prior = priorFile ? domainRows(priorFile) : null;
        const rows = await lookalikeReport(domain, exclusions, (count) => setStatus('Checked ' + summary.format(count) + ' indexed domains…'), controller.signal);
        const candidates = domainRows({ header, rows });
        if (additional && domainsFile) {
          for (const row of matchUploadedLookalikes(domain, exclusions, additional, domainsFile.name)) {
            const existing = candidates.get(row[0].replace(/^www\./, ''));
            if (!existing) candidates.set(row[0].replace(/^www\./, ''), [row]);
            else if (!existing.some((entry) => entry[5] === row[5])) existing.push(row);
          }
        }
        const warningReport = warningFile && second
          ? checkWarnings({ header, rows: [...candidates.values()].flat() }, warningFile, second.name)
          : null;
        const warnings = warningReport ? domainRows(warningReport) : null;
        let newCount = 0;
        let exactCount = 0;
        const records = [...candidates].map(([host, evidence]) => {
          const recent = prior ? !prior.has(host) : false;
          const hits = warnings?.get(host)?.filter((row) => row[1] === 'Exact warning-list match') ?? [];
          newCount += Number(recent);
          exactCount += Number(hits.length > 0);
          const primary = evidence[0];
          const row = [host, [...new Set(evidence.map((entry) => entry[1]))].join(' · '), primary[2], primary[3], primary[4],
            [...new Set(evidence.map((entry) => entry[5]))].join(' · '), prior ? (recent ? 'New in this scan' : 'Seen before') : '',
            hits.length ? 'Exact warning-list match' : warningFile ? 'No match in supplied list' : '',
            hits.map((entry) => [entry[2], entry[3]].filter(Boolean).join(' — ')).join(' · ')];
          return { row, rank: hits.length ? 0 : recent ? 1 : 2 };
        }).sort((a, b) => a.rank - b.rank);
        setResult({
          header: [...header, 'scan_comparison', 'warning_status', 'warning_evidence'],
          rows: records.map(({ row }) => row),
          message: [summary.format(records.length) + ' lookalikes',
            prior ? summary.format(newCount) + ' new against prior scan' : '',
            warningFile ? summary.format(exactCount) + ' exact warning-list matches' : ''].filter(Boolean).join(' · '),
          context: 'Store checked: ' + domain.trim() + ' · ' + new Date().toLocaleDateString()
            + (first ? ' · Prior scan: ' + first.name : '') + (second ? ' · Warning list: ' + second.name : ''),
        });
        trackTool('tool_completed');
      } else if (first) {
        const csv = await readToolCsv(first);
        if (audit) {
          const rows = repairCampaigns(csv, naming);
          const changed = rows.filter((row) => row[2] && row[1] !== row[2]).length;
          const review = rows.filter((row) => row[3] === 'Review').length;
          setResult({
            header: ['data_row', 'original_url', 'suggested_url', 'status', 'issues'],
            rows: [...rows.filter((row) => row[3] !== 'OK'), ...rows.filter((row) => row[3] === 'OK')],
            message: summary.format(changed) + ' URLs with suggested changes · ' + summary.format(review) + ' need review',
            context: first.name + ' · ' + new Date().toLocaleDateString(),
          });
        } else if (second) {
          const other = await readToolCsv(second);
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
      {audit && (
        <>
          <CampaignQrBuilder />
          <h3 className="mb-2 text-xl font-bold">Audit campaign URLs in a CSV</h3>
        </>
      )}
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
            <p className="text-sm text-slate-600">DNSniffer supplies indexed domains containing your brand spelling. An optional domain export adds single-character typos and swaps. Similar names are candidates for review. Dates describe observations in the source.</p>
            <FileField label="Prior scan CSV (optional)" file={first} disabled={busy} onChange={(file) => { setFirst(file); clearResult(); }} />
            <FileField label="Warning-list CSV (optional)" file={second} disabled={busy} onChange={(file) => { setSecond(file); clearResult(); }} />
            <FileField label="Additional domain export CSV (optional)" file={domainsFile} disabled={busy} onChange={(file) => { setDomainsFile(file); clearResult(); }} />
            <p className="text-sm text-slate-600">Files stay in your browser.</p>
          </>
        ) : (
          <>
            <FileField label={audit ? 'Campaign URLs CSV' : difference ? 'Older lookalike CSV' : 'Candidate domains CSV'}
              file={first} disabled={busy} onChange={(file) => { setFirst(file); clearResult(); }} />
            {!audit && <FileField label={warning ? 'Warning-list CSV' : 'Newer lookalike CSV'}
              file={second} disabled={busy} onChange={(file) => { setSecond(file); clearResult(); }} />}
            {audit && (
              <fieldset className="grid gap-2 sm:grid-cols-2">
                <label className="grid gap-1">
                  UTM naming style
                  <select className={inputClass} value={naming.style} disabled={busy} onChange={(event) => {
                    setNaming({ ...naming, style: event.target.value }); clearResult();
                  }}>
                    <option value="preserve">Keep existing spelling</option>
                    <option value="lowercase">Lowercase</option>
                    <option value="hyphen">Lowercase with hyphens</option>
                    <option value="underscore">Lowercase with underscores</option>
                  </select>
                </label>
                {(['source', 'medium', 'campaign'] as const).map((tag) => (
                  <label key={tag} className="grid gap-1">
                    Default {tag} (optional)
                    <input className={inputClass} value={naming[tag]} disabled={busy} onChange={(event) => {
                      setNaming({ ...naming, [tag]: event.target.value }); clearResult();
                    }} />
                  </label>
                ))}
              </fieldset>
            )}
            <p className="text-sm text-slate-600">
              {audit ? 'Include a URL column such as url, campaign_url, or final_url.'
                : warning ? 'Include a domain or URL column in both files. Use source and date columns in the warning list to carry them into the report.'
                : 'Use two exports from the same brand scan. Each file needs a domain or URL column.'} Files stay in your browser.
            </p>
          </>
        )}
        <div className="flex flex-wrap gap-3">
          <button className={buttonClass} disabled={busy || (!brand && (!first || (!audit && !second)))}>
            {brand ? 'Find lookalikes' : difference ? 'Compare exports' : warning ? 'Check warning list' : 'Preview URL fixes'}
          </button>
          {brand && busy && <button type="button" className={secondaryAction} onClick={() => active.current?.abort()}>Cancel scan</button>}
        </div>
      </form>
      {status && <p role="status" className="mt-3 text-slate-600">{status}</p>}
      {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
      {result && (
        <section className="mt-5 rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="mb-1 text-lg font-bold">{brand ? 'Brand protection report' : tool.name}</h3>
          {result.context && <p className="mb-2 break-words text-sm text-slate-600">{result.context}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <p role="status" className="font-semibold">{result.message}</p>
            <button type="button" className={buttonClass + ' print:hidden'} onClick={() => {
              downloadToolCsv(tool.id.slice(5) + '.csv', result.header, result.rows);
            }}>
              {audit ? 'Download corrected URLs CSV' : 'Download full CSV'}
            </button>
            {brand ? <BrandPrintReport result={result} /> : <PrintReport title={tool.name} header={result.header}
              rows={result.rows} summary={result.message} context={result.context}
              spec={{ id: tool.id, kind: 'tool', hook: audit ? 'Are your campaign links ready to measure?' : undefined,
                description: tool.intro, resultLabel: audit ? 'CAMPAIGN URLS REVIEWED' : 'MATCHES IN THIS REPORT' }} />}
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
          {brand && (
            <div className="mt-4 text-sm">
              <h4 className="font-semibold">Next steps</h4>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Confirm which domains belong to you or an authorized partner.</li>
                <li>Review exact warning-list matches and new lookalikes first. Record the source and date for anything you escalate.</li>
                <li>Save this CSV as your baseline for the next scan.</li>
              </ol>
              <p className="mt-2 print:hidden">Want to see how Burton handled lookalike sites? <a className="text-teal-900 underline" href="https://odysee.com/@A.I.Sales:8/How-Burton-proactively-stopped-4K+-scam-websites-before-they-stole-its-customers'-payment-details:0">Watch the optional walkthrough</a>.</p>
            </div>
          )}
          {(difference || warning) && <div className="mt-4 text-sm">
            <h4 className="font-semibold">Next steps</h4>
            <p>{difference ? 'Check whether newly listed domains are yours or belong to an authorized partner. Save the newer scan for your next comparison.'
              : 'Verify exact matches against the named warning list and check the report date before escalating.'}</p>
          </div>}
          {audit && <div className="mt-4 text-sm">
            <h4 className="font-semibold">Next steps</h4>
            <p>Resolve conflicting tags and duplicates, check the suggested links, then import the approved URLs into your campaign workflow.</p>
            <p className="mt-2 print:hidden"><a className="text-teal-900 underline" href="#hyros">Explore HYROS ad attribution</a> to connect campaigns to sales.</p>
          </div>}
        </section>
      )}
    </article>
  );
}
