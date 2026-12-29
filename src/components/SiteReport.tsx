import ReportPromo from './ReportPromo';
import { healthcare } from '@/lib/offerRouting';
import { auditOutputs, auditPlan, blank, demoSheet, localReview } from '@/lib/businessAudit';
import { Builder, LocalScore, AuditResults, Drafts } from './AuditBuilder';
import { savedPage } from '@/lib/siteReport';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, FileDown, Globe2, Printer } from 'lucide-react';
import {
  website,
  brand,
  homepage,
  technology,
  emailTrust,
  pageSpeed,
  importedReviews,
  reviewBatch,
  lighthouse,
  type Batch,
  type Finding,
} from '@/lib/siteReport';
import { places } from '@/lib/sitePlaces';
import { downloadToolCsv } from '@/lib/toolCsv';
import { toolPath } from '@/lib/tools';

const businessFields = [
  ['visits', 'Monthly visits'],
  ['leads', 'Inquiries'],
  ['wins', 'New customers'],
  ['spend', 'Monthly marketing cost'],
  ['value', 'Contribution per customer'],
  ['missed', 'Unanswered inquiries'],
];
function commercial(input: Record<string, string>, unit: string): Finding[] {
  const num = (key: string) =>
    input[key]?.trim() && Number.isFinite(+input[key]) && +input[key] >= 0 ? +input[key] : null;
  const visits = num('visits'),
    leads = num('leads'),
    wins = num('wins'),
    spend = num('spend'),
    value = num('value'),
    missed = num('missed');
  const out: Finding[] = [];
  const add = (name: string, evidence: string, action: string, review = false) =>
    out.push({
      area: 'Sales economics',
      name,
      status: review ? 'Review' : 'Observed',
      evidence,
      action,
      owner: 'Sales lead',
      source: 'Supplied figures',
    } as Finding);
  const money = (n: number) =>
    new Intl.NumberFormat('en', { style: 'currency', currency: unit, maximumFractionDigits: 2 }).format(n);
  if (visits && leads !== null)
    add(
      'Visit to inquiry',
      ((100 * leads) / visits).toFixed(2) + '%',
      'Compare inquiry rates by traffic source and device. Check whether a shorter form increases qualified leads.',
    );
  if (leads && wins !== null)
    add(
      'Inquiry to customer',
      ((100 * wins) / leads).toFixed(2) + '%',
      'Review a sample of lost quotes. Separate pricing objections from delayed follow-up.',
    );
  if (wins && spend !== null)
    add(
      'Marketing cost per new customer',
      money(spend / wins),
      'Compare with contribution over the same buying cycle. Include sales labour separately.',
    );
  if (wins !== null && spend !== null && value !== null)
    add(
      'Contribution after marketing',
      money(wins * value - spend) +
        ' before fixed costs · ' +
        (value
          ? 'break-even at ' + Math.ceil(spend / value) + ' customers'
          : 'no positive unit contribution'),
      'Compare monthly customer contribution with acquisition spend. Check refunds and repeat orders before scaling.',
      wins * value < spend,
    );
  if (missed !== null && leads && missed <= leads) {
    add(
      'Unanswered inquiries',
      missed + ' of ' + leads,
      'Route one test inquiry to an assigned person. Measure time to first human response.',
      missed > 0,
    );
    if (wins !== null && value !== null && missed > 0 && leads > missed && wins <= leads - missed)
      add(
        'Follow-up scenario',
        money(((missed * 0.25 * wins) / (leads - missed)) * value) +
          ' potential contribution before follow-up costs',
        'Illustration only. Assumes 25% of missed inquiries are reached and convert at the answered inquiry rate. Test on a small cohort.',
      );
  }
  return out;
}

const leads: Record<string, [string, string]> = {
  'Brand protection': ['Full lookalike comparison', '/#tool-brand-lookalikes'],
  Conversion: ['Estimate missed leads', toolPath('tool-missed-lead-calculator')],
  Technology: ['Compare software costs', '/compare/'],
  'Sales economics': ['Check missed inquiries', toolPath('tool-missed-lead-calculator')],
  Performance: ['Explore the Lighthouse report', '/#tool-landing-page-check'],
  SEO: ['Open the SEO scorecard', '/#tool-seo-scorecard'],
};
const checklist = [
  [
    'Sales follow-up',
    'Does every inquiry reach an assigned person?',
    'Send a test inquiry with permission. Check assignment, response time and follow-up after one day.',
  ],
  [
    'Revenue attribution',
    'Can closed sales be tied to the original campaign?',
    'Reconcile ten recent sales with CRM records and campaign tags. Record missing or duplicate sources.',
  ],
  [
    'Conversion',
    'Can a mobile visitor complete a quote request?',
    'Test the path from landing page to confirmation and verify the booking reaches the correct calendar.',
  ],
  [
    'Customer trust',
    'Are billing and support details consistent?',
    'Compare the official company name, phone, returns terms and support channels across checkout, invoices and public listings.',
  ],
  [
    'Retention',
    'Do repeat customers receive the right follow-up?',
    'Review the last renewal cohort and record cancellation reasons and repeat purchase timing.',
  ],
  [
    'Technology',
    'Are paid subscriptions actively used?',
    'Match the last invoice to active users, workflows and plan limits before cancelling overlapping tools.',
  ],
];
const labels = [
  'Mobile audit',
  'Desktop audit',
  'Business technology',
  'Homepage',
  'Email routing',
  'Sender authentication',
  'Domain email policy',
  'Google Maps',
];
type Entry = { label: string; batch?: Batch; error?: string };
const empty: Record<string, string> = {};
function priority(f: Finding) {
  if (f.area === 'Marketing' || f.area === 'Google reviews') return 0;
  if (f.status === 'Fix' || f.area === 'Conversion' || f.area === 'Buyer confidence') return 1;
  return f.area === 'Page scores' || f.area === 'Email trust' ? 3 : 2;
}
function message(e: unknown) {
  if (e instanceof TypeError) return 'Provider unreachable. Check the connection or try again later.';
  return e instanceof Error ? e.message : 'Source unavailable.';
}
export default function SiteReport() {
  const [sheet, update] = useState(blank);
  const [checkBrand, setCheckBrand] = useState(false);
  const [offline, setOffline] = useState(false);
  const [showOffers, include] = useState(false);
  const [address, setAddress] = useState('');
  const [target, setTarget] = useState<ReturnType<typeof website>>();
  const [date, setDate] = useState('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [local, setLocal] = useState<Record<string, Batch>>({});
  const [error, setError] = useState('');
  const [input, setInput] = useState(empty);
  const [unit, setUnit] = useState('EUR');
  const [rating, setRating] = useState(''),
    [count, setCount] = useState('');
  const [fileReset, resetFiles] = useState(0);
  const [filter, setFilter] = useState('All');
  const active = useRef<AbortController>();
  const busy = entries.some((e) => !e.batch && !e.error);
  useEffect(() => () => active.current?.abort(), []);
  function run(demo = false) {
    let t: ReturnType<typeof website>;
    try {
      t = website(demo ? 'oakline-roofing.example.com' : address);
      if (demo) setAddress('');
    } catch {
      setError('Enter a public website such as example.com, without login details or a custom port.');
      return;
    }
    active.current?.abort();
    const control = new AbortController();
    active.current = control;
    setError('');
    setFilter('All');
    if (demo || sheet.demo || target?.host !== t.host) {
      update(demo ? demoSheet() : blank());
      include(false);
      setLocal({});
      resetFiles((i) => i + 1);
      setInput({});
      setRating('');
      setCount('');
    }
    setTarget(t);
    setDate(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC');
    if (demo || offline) {
      setEntries([]);
      return;
    }
    const sources = checkBrand ? [...labels, 'Brand matches'] : labels;
    setEntries(sources.map((label) => ({ label })));
    const page = homepage(t, AbortSignal.any([control.signal, AbortSignal.timeout(30000)]));
    const jobs = [
      (s: AbortSignal) => pageSpeed(t, 'mobile', s),
      (s: AbortSignal) => pageSpeed(t, 'desktop', s),
      (s: AbortSignal) => technology(t, s),
      () => page,
      ...(['MX', 'SPF', 'DMARC'] as const).map((kind) => (s: AbortSignal) => emailTrust(t, kind, s)),
      async (s: AbortSignal) => {
        const query = import.meta.env.VITE_MAPS_BROWSER_KEY
          ? await page.then(
              (b) => b.query,
              () => undefined,
            )
          : undefined;
        return places(t.host, s, query);
      },
      ...(checkBrand ? [(s: AbortSignal) => brand(t, s)] : []),
    ];
    jobs.forEach(async (job, i) => {
      const signal = AbortSignal.any([
        control.signal,
        AbortSignal.timeout(i < 2 ? 65000 : sources[i] === 'Google Maps' ? 50000 : 32000),
      ]);
      let entry: Entry;
      try {
        const batch = await Promise.race([
          job(signal),
          new Promise<never>((_, reject) =>
            signal.addEventListener('abort', () => reject(Error('Timed out. Try again later.')), {
              once: true,
            }),
          ),
        ]);
        entry = { label: sources[i], batch };
      } catch (e) {
        entry = { label: sources[i], error: message(e) };
      }
      if (active.current === control && !control.signal.aborted)
        setEntries((prev) => prev.map((r, j) => (i === j ? entry : r)));
    });
  }
  async function upload(file: File | undefined, key: string) {
    if (!file || !target) return;
    const token = active.current;
    try {
      if (file.size > 20 * 1024 * 1024) throw Error('Use a JSON file smaller than 20 MB.');
      const contents = await file.text();
      const data = key === 'html' ? contents : JSON.parse(contents);
      if (active.current !== token) return;
      const batch =
        key === 'html'
          ? savedPage(contents, target)
          : key === 'reviews'
            ? importedReviews(data)
            : lighthouse(data, target, 'Imported Lighthouse');
      setLocal((old) => ({ ...old, [key]: batch }));
      setError('');
    } catch (e) {
      setError(message(e));
    }
  }
  const publicOnly = healthcare(sheet.profile.segment);
  const localReviews = publicOnly && local.reviews?.replySample ? undefined : local.reviews;
  const importedPage = !publicOnly && local.html;
  const pageEntry = entries.find((e) => e.label === 'Homepage');
  const page = importedPage || pageEntry?.batch;
  const maps = entries.find((e) => e.label === 'Google Maps');
  const batches = [
    ...entries.flatMap((e) =>
      e.batch && !(importedPage && e.label === 'Homepage') && !(localReviews && e.label === 'Google Maps')
        ? [e.batch]
        : [],
    ),
    ...Object.values(local).filter((batch) => !publicOnly || batch === localReviews),
  ];
  const inconsistent =
    Object.entries(input).some(
      ([k, v]) => v !== '' && (+v < 0 || (!['value', 'spend'].includes(k) && !Number.isSafeInteger(+v))),
    ) ||
    !!(
      input.leads &&
      ((input.wins && +input.wins > +input.leads) ||
        (input.missed && +input.missed + (+input.wins || 0) > +input.leads))
    );
  const ratingBatch = batches.find((b) => b.reviewCount != null);
  const review = localReview(
    sheet.profile,
    ratingBatch?.reviewCount,
    localReviews?.replySample,
    ratingBatch?.source,
  );
  const observations = [
    ...review.checks,
    ...batches.flatMap((b) => b.findings),
    ...(publicOnly || inconsistent ? [] : commercial(input, unit)),
  ];
  const plan = auditPlan(sheet, observations);
  const confirmed = plan
    .filter((t) => t.source === 'Business profile' || t.source === 'Owner checklist')
    .map((t) => ({
      area: t.source,
      name: t.title,
      evidence: t.reason,
      status: 'Review' as const,
      source: 'Entered observations',
      owner: 'Business owner',
      action: t.action,
    }));
  const findings = [...observations, ...confirmed];
  const outputs = auditOutputs(sheet);
  const issues = findings
    .filter((f) => f.status !== 'Observed')
    .sort((a, b) => Number(b.status === 'Fix') - Number(a.status === 'Fix'));
  const priorities = [...issues]
    .filter((f) => f.area !== 'Brand protection')
    .sort((a, b) => priority(a) - priority(b))
    .filter((f, i, sorted) => sorted.findIndex((x) => x.name === f.name) === i)
    .slice(0, 3);
  const groups = [...new Set(findings.map((f) => f.area))].filter((area) => area !== 'Marketing');
  function csv() {
    const rows = findings
      .filter((f) => f.source !== 'Google Maps')
      .map((f) => [target!.host, date, f.area, f.name, f.status, f.evidence, f.action, f.owner, f.source]);
    const push = (group: string, name: string, value: string, action: string, source: string) =>
      rows.push([target!.host, date, group, name, 'Included', value, action, '', source]);
    if (sheet.demo) push('Sample', 'Fictional data', 'Illustrative inputs only', '', 'Demo');
    for (const t of plan)
      if (t.source !== 'Google Maps')
        push(
          'Business action plan',
          t.title,
          t.impact,
          [t.action, t.fit].filter(Boolean).join(' '),
          t.source,
        );
    for (const n of outputs.notes) push('Free tool', n.name, n.text, '', 'User-reviewed summary');
    for (const c of outputs.estimates) {
      push(c.name, c.label, c.amount, c.formula, 'Model · USD');
      for (const [k, v] of [...c.inputs, ...c.rows, ...c.cases]) push(c.name, k, v, '', 'Model · USD');
    }
    for (const e of entries)
      if (e.error)
        rows.push([target!.host, date, 'Coverage', e.label, 'Missing', e.error, 'Verify separately', '', '']);
    for (const [area, name, action] of checklist)
      rows.push([target!.host, date, area, name, 'Manual check', '', action, '', 'Checklist']);
    downloadToolCsv(
      (sheet.demo ? 'FICTIONAL-' : '') + target!.host + '-business-report.csv',
      ['website', 'run', 'area', 'check', 'status', 'evidence', 'next step', 'owner', 'source'],
      rows.map((row) => row.map((cell) => (/^[\s]*[=+@-]/.test(cell) ? "'" + cell : cell))),
    );
  }
  return (
    <div className="site-check">
      <section className="audit-intro screen-only">
        <div className="eyebrow">Free business audit · No AI required</div>
        <h1>Where could your business be losing sales?</h1>
        <p>
          Enter a website to check its offer, customer journey, marketing technology and reviews. Get a
          campaign idea based on the homepage.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run();
          }}
        >
          <input
            aria-label="Website"
            value={address}
            autoComplete="url"
            required
            inputMode="url"
            placeholder="yourcompany.com"
            disabled={busy}
            onChange={(e) => setAddress(e.target.value)}
          />
          <button className="ea-primary" disabled={busy}>
            {busy ? 'Checking sources…' : 'Build my report'}
            <ArrowRight size={18} />
          </button>
        </form>
        <div className="audit-modes">
          <label>
            <input
              type="checkbox"
              checked={offline}
              disabled={busy}
              onChange={(e) => setOffline(e.target.checked)}
            />
            Use my data only
          </label>
          {!offline && (
            <label>
              <input
                type="checkbox"
                checked={checkBrand}
                disabled={busy}
                onChange={(e) => setCheckBrand(e.target.checked)}
              />
              Include lookalike domains
            </label>
          )}
          {!target && (
            <button type="button" disabled={busy} onClick={() => run(true)}>
              Try a sample roofing audit →
            </button>
          )}
          {target && (
            <button
              type="button"
              onClick={() => {
                active.current?.abort();
                setTarget(undefined);
                setAddress('');
                setEntries([]);
                setLocal({});
                setInput({});
                setRating('');
                setCount('');
                update(blank());
                setError('');
              }}
            >
              Reset audit
            </button>
          )}
        </div>
        <small>
          “Use my data only” skips automatic lookups. Otherwise use a public business site. Only the homepage
          and domain are checked. Google and Hugging Face receive public lookups. Jina Reader retrieves
          blocked homepages. DNSniffer is optional. Paths, query strings and private business figures are
          excluded.
        </small>
      </section>
      {!target && (
        <div className="audit-grid">
          {[
            ['Search & usability', 'SEO, loading speed, mobile experience and accessibility.'],
            [
              'Reputation & trust',
              'Google ratings when available, published customer proof and email authentication.',
            ],
            ['Business performance', 'Software, lead handling, acquisition costs and break-even figures.'],
          ].map(([title, text]) => (
            <section className="decision" key={title}>
              <Globe2 />
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      )}
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      {target && (
        <>
          {sheet.demo && (
            <div className="demo-banner">
              Fictional roofing example · All inputs and results are illustrative.{' '}
            </div>
          )}
          {(pageEntry || page) && (
            <section className="decision company-readout" aria-live="polite">
              <small>
                {target.host} · {page?.source || 'Homepage'}
              </small>
              <h2>Marketing opportunities</h2>
              {page ? (
                page.findings
                  .filter((f) => f.area === 'Marketing')
                  .map((f) => (
                    <div className="audit-task" key={f.name}>
                      <b>{f.name}</b>
                      <p>{f.evidence}</p>
                      <p>{f.action}</p>
                    </div>
                  ))
              ) : (
                <p>
                  {pageEntry?.error
                    ? 'Could not read the homepage. Add saved HTML under the report to analyze the offer and technology.'
                    : 'Reading the homepage…'}
                </p>
              )}
              <div className="audit-task">
                <b>{ratingBatch?.source || 'Google reviews'}</b>
                <p>
                  {ratingBatch
                    ? ratingBatch.findings[0]?.evidence + ' · ' + ratingBatch.note
                    : maps?.error || (maps ? 'Checking Google Maps…' : 'No ratings supplied.')}
                </p>
                {maps && (
                  <a
                    className="underline"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={
                      'https://www.google.com/maps/search/?api=1&query=' +
                      encodeURIComponent(pageEntry?.batch?.query || target.host)
                    }
                  >
                    Verify the location and reviews on Google Maps ↗
                  </a>
                )}
              </div>
            </section>
          )}
          <Builder
            key={target.host + String(sheet.demo)}
            sheet={sheet}
            update={update}
            local={review}
            plan={plan}
            outputs={outputs}
          />
          <section className="decision audit-summary">
            <div className="audit-heading flex flex-wrap justify-between gap-3">
              <div>
                <span>Efficient Ads · Business audit · {date}</span>
                <h2>{sheet.profile.name || target.host}</h2>
                {sheet.profile.name && (
                  <p>
                    {target.host} {sheet.profile.market}
                  </p>
                )}
              </div>
              <div className="screen-only flex flex-wrap gap-2">
                {busy ? (
                  <button
                    className="ea-secondary"
                    onClick={() => {
                      active.current?.abort();
                      setEntries((prev) =>
                        prev.map((e) => (e.batch || e.error ? e : { ...e, error: 'Cancelled' })),
                      );
                    }}
                  >
                    Stop checks
                  </button>
                ) : (
                  <>
                    <button className="ea-primary" onClick={() => window.print()}>
                      <Printer size={16} /> Print / Save PDF
                    </button>
                    <button className="ea-secondary" onClick={csv}>
                      <FileDown size={16} /> CSV
                    </button>
                    <ReportPromo
                      spec={{
                        kind: 'report',
                        path: '/website-report/',
                        hook: 'What could be costing your website customers?',
                      }}
                      title="Website audit"
                      finding={issues.length + ' flagged out of ' + findings.length + ' findings.'}
                      detail="Review the priority actions in your audit."
                    />
                  </>
                )}
              </div>
            </div>
            <p role="status">
              {!entries.length
                ? 'Local report · no live requests'
                : busy
                  ? entries.filter((e) => e.batch || e.error).length +
                    ' of ' +
                    entries.length +
                    ' sources checked…'
                  : entries.filter((e) => e.batch).length +
                    ' of ' +
                    entries.length +
                    ' live sources returned data'}{' '}
              · {findings.length} findings · {issues.length} flagged for attention
            </p>
            {entries.length > 0 && (
              <progress max={entries.length} value={entries.filter((e) => e.batch || e.error).length} />
            )}
            <LocalScore local={review} />
            <div className="audit-totals">
              <span>
                {plan.length} action {plan.length === 1 ? 'area' : 'areas'}
              </span>
              <span>
                {outputs.estimates.length} {outputs.estimates.length === 1 ? 'calculation' : 'calculations'}
              </span>
              <span>
                {outputs.notes.length} tool {outputs.notes.length === 1 ? 'result' : 'results'}
              </span>
            </div>
            {outputs.estimates.map((c) => (
              <p key={c.id}>
                <b>
                  {c.name} · {c.net}
                </b>{' '}
                modelled net change after entered costs
              </p>
            ))}
            <label className="audit-choice screen-only">
              <input type="checkbox" checked={showOffers} onChange={(e) => include(e.target.checked)} />
              Include suggested tools and software links in PDF
            </label>
            {entries.some((e) => e.error) && (
              <p className="screen-only">
                <b>Unavailable · </b>
                {entries
                  .filter((e) => e.error)
                  .map((e) => e.label)
                  .join(', ')}
                . See sources below or add local data.
              </p>
            )}
            <div className="scoreboard">
              {findings
                .filter((f) => f.area === 'Page scores')
                .map((f) => (
                  <div key={f.source + f.name}>
                    <small>{f.source}</small>
                    <b>{f.name}</b>
                    <strong>{f.evidence}</strong>
                    <meter min={0} max={100} value={parseInt(f.evidence)} aria-label={f.name} />
                  </div>
                ))}
            </div>
            {outputs.estimates.length > 1 && (
              <p>
                <b>Compare these scenarios separately.</b> They may cover the same sales.
              </p>
            )}
            <h3>Priority actions</h3>
            {priorities.length ? (
              priorities.map((f, i) => (
                <div className="audit-task" key={f.name}>
                  <b>
                    {i + 1}. {f.name} · {f.owner}
                  </b>
                  <p>{f.action}</p>
                  <small>
                    {f.source} · {f.evidence}
                  </small>
                </div>
              ))
            ) : (
              <p>
                {busy
                  ? 'Waiting for results…'
                  : 'No issues flagged yet. Add review counts, answer the business checklist or attach a result. Missing data does not indicate a pass.'}
              </p>
            )}
          </section>
          <AuditResults outputs={outputs} plan={plan} showOffers={showOffers} />
          <Drafts host={target.host} sheet={sheet} update={update} priorities={priorities} plan={plan} />
          <details className="decision screen-only" key={target.host}>
            <summary>Add Google reviews, page audits or sales figures</summary>
            {publicOnly ? (
              <p>Use public rating totals only. File imports and private sales inputs are excluded.</p>
            ) : (
              <p>
                Optional inputs stay in this tab. Choose files for this business only. Imported ratings
                replace the live rating. Check the location yourself. For deeper conversion checks, save the
                homepage as HTML in your browser and choose that file here.
              </p>
            )}
            {!publicOnly && (
              <div className="audit-grid" key={fileReset}>
                <label>
                  Business Profile reviews JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => upload(e.target.files?.[0], 'reviews')}
                  />
                </label>
                <label>
                  Saved homepage HTML
                  <input
                    type="file"
                    accept=".html,.htm"
                    onChange={(e) => upload(e.target.files?.[0], 'html')}
                  />
                </label>
                <label>
                  Lighthouse JSON
                  <input type="file" accept=".json" onChange={(e) => upload(e.target.files?.[0], 'page')} />
                </label>
                <a
                  href={'https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(target.url)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open PageSpeed Insights ↗
                </a>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                try {
                  const batch = reviewBatch(
                    +count,
                    rating ? +rating : null,
                    'Manually supplied Google ratings',
                  );
                  setLocal((old) => ({ ...old, reviews: batch }));
                  setError('');
                } catch (e) {
                  setError(message(e));
                }
              }}
            >
              <a
                href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(target.host)}
                target="_blank"
                rel="noreferrer"
              >
                Find listing ↗
              </a>
              <label>
                Google rating
                <input
                  type="number"
                  step=".01"
                  min="1"
                  max="5"
                  required={+count > 0}
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </label>
              <label>
                Rating count
                <input
                  type="number"
                  min="0"
                  required
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                />
              </label>
              <button className="ea-primary">Apply ratings</button>
            </form>
            {!publicOnly && (
              <>
                <h3>Monthly sales figures</h3>
                <p>
                  Use the same cohort for all counts. Contribution is sales less variable costs before
                  marketing.
                </p>
                <div className="audit-grid">
                  {businessFields.map(([key, label]) => (
                    <label key={key}>
                      {label}
                      <input
                        type="number"
                        min="0"
                        step={['value', 'spend'].includes(key) ? '.01' : '1'}
                        value={input[key] ?? ''}
                        onChange={(e) => setInput({ ...input, [key]: e.target.value })}
                      />
                    </label>
                  ))}
                  <label>
                    Currency
                    <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                      {['EUR', 'GBP', 'USD'].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                </div>
                {inconsistent && (
                  <p role="alert">
                    Use nonnegative amounts and whole counts. Unanswered inquiries plus wins cannot exceed
                    inquiries.
                  </p>
                )}
              </>
            )}
            <button
              type="button"
              className="ea-secondary"
              onClick={() => {
                setInput({});
                setLocal({});
                resetFiles((i) => i + 1);
                setCount('');
                setRating('');
                setError('');
              }}
            >
              Clear sales figures, ratings and imports
            </button>
          </details>
          <div className="screen-only flex gap-2 flex-wrap">
            {['All', 'Needs attention'].map((k) => (
              <button
                key={k}
                className={filter === k ? 'ea-primary' : 'ea-secondary'}
                aria-pressed={filter === k}
                onClick={() => setFilter(k)}
              >
                {k}
              </button>
            ))}
          </div>
          {groups.map((area) => (
            <section key={area} className={'decision findings ' + (filter !== 'All' ? 'issues-only' : '')}>
              <h2>{area}</h2>
              {findings
                .filter((f) => f.area === area)
                .map((f, i) => (
                  <div className={'audit-row ' + f.status} key={i}>
                    <div>
                      <small>
                        {f.status} · {f.source}
                      </small>
                      <h3>{f.name}</h3>
                      <p>{f.evidence}</p>
                    </div>
                    <div>
                      <b>
                        {f.status === 'Observed' ? 'Keep checking' : 'Next step'} · {f.owner}
                      </b>
                      <p>{f.action}</p>
                    </div>
                  </div>
                ))}
              {leads[area] && (
                <a
                  className={showOffers ? '' : 'screen-only'}
                  target="_blank"
                  rel="noopener"
                  href={leads[area][1]}
                >
                  {leads[area][0]} →
                </a>
              )}
            </section>
          ))}
          <section className="decision">
            <h2>Checks for the business owner</h2>
            <p>These are questions to investigate, separate from measured results.</p>
            {checklist.map(([area, q, a]) => (
              <div key={q} className="audit-task">
                <b>
                  {area} · {q}
                </b>
                <p>{a}</p>
              </div>
            ))}
          </section>
          <section className="decision">
            <h2>Sources and limits</h2>
            {!entries.length && (
              <p>
                Local mode · No live website, Google, email or brand checks were made. Figures come from
                entries, uploaded files or a labelled example.
              </p>
            )}
            {entries.map((e) => (
              <p className="audit-task" key={e.label}>
                <b>{e.label} · </b>
                {e.error ?? (e.batch ? e.batch.source + ' · ' + e.batch.note : 'Checking…')}
              </p>
            ))}
            {Object.values(local).map((b) => (
              <p key={b.source}>
                {b.source} · {b.note}
              </p>
            ))}
            <p>
              Results cover public samples, not a whole-site crawl or a security certification. HTTPS and
              email checks cover public trust indicators only. Missing evidence is never scored as a failure.
              Review flags use screening rules including ratings below 4 and Lighthouse scores below 90. Live
              Google Maps figures are excluded from CSV. No review authors or comments are exported.
            </p>
            <p>
              Some linked tools include referral offers. Efficient Ads may earn a commission at no additional
              cost to you.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
