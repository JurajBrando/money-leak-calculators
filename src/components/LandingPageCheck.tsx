import { trackTool } from '@/lib/toolAnalytics';
import { useState, type FormEvent } from 'react';
import { Accessibility, Gauge } from 'lucide-react';
import ReportCsv from '@/components/ReportCsv';
import { readLandingPageReport } from '@/lib/landingPageReport';
import { primaryAction } from '@/lib/toolUi';

const maxFileSize = 25 * 1024 * 1024;
const ranking = 'Speed fixes are ranked by estimated time and transfer savings, then by audit score. Accessibility fixes are ranked by Lighthouse audit weight and score. Savings can overlap. Test keyboard and screen-reader access separately.';

export default function LandingPageCheck() {
  const [file, setFile] = useState<File>();
  const [report, setReport] = useState<ReturnType<typeof readLandingPageReport>>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy) return;
    setError('');
    setReport(undefined);
    if (file.size > maxFileSize) {
      setError('Choose a Lighthouse JSON export under 25 MB.');
      return;
    }
    setBusy(true);
    try {
      const json = (await file.text()).replace(/^\uFEFF/, '');
      setReport(readLandingPageReport(JSON.parse(json)));
      trackTool('tool_completed');
    } catch (problem) {
      setError(problem instanceof SyntaxError
        ? 'This file is not valid JSON. Choose Save as JSON in the Lighthouse report menu.'
        : problem instanceof Error ? problem.message : 'The report could not be read.');
    } finally {
      setBusy(false);
    }
  }

  const scoreLabel = (value: number | null) => value === null ? 'Score unavailable' : Math.round(value * 100) + '/100';
  const sections = report && [
    { area: 'Speed', score: report.performanceScore, available: report.hasPerformance, icon: Gauge },
    { area: 'Accessibility', score: report.accessibilityScore, available: report.hasAccessibility, icon: Accessibility },
  ];

  const reportRows = sections?.flatMap((section) => report?.fixes.filter((fix) => fix.area === section.area)
    .map((fix, i) => [fix.area, String(i + 1), fix.title, fix.action, fix.evidence]) ?? []) ?? [];

  return (
    <article className="space-y-4">
      <header className="ea-library-hero">
        <h1>Landing Page Check</h1>
        <p>Find the mobile speed and accessibility fixes to tackle first. Your Lighthouse report stays in your browser. No signup.</p>
      </header>

      <form className="ea-tool-panel" onSubmit={(event) => void analyze(event)}>
        <h2 className="ea-panel-title">Upload a Lighthouse report</h2>
        <p className="text-sm text-slate-600">In Chrome DevTools, run Lighthouse with Mobile, Performance and Accessibility selected. Open the report menu and choose <strong>Save as JSON</strong>.</p>
        <label className="grid gap-1 font-semibold">Lighthouse JSON report
          <input type="file" accept=".json,application/json" disabled={busy} onChange={(event) => {
            setFile(event.target.files?.[0]);
            setError('');
            setReport(undefined);
          }} />
        </label>
        <div><button className={primaryAction} disabled={!file || busy}>{busy ? 'Reading report…' : 'Find fixes'}</button></div>
        {error && <p role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
      </form>

      {report && sections && (
        <section className="ea-tool-panel" aria-labelledby="landing-check-results">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="landing-check-results" className="ea-panel-title">Prioritized fixes</h2>
              <p role="status" className="font-semibold">{report.fixes.length} {report.fixes.length === 1 ? 'fix' : 'fixes'} · {report.device} audit</p>
              <p className="break-all text-sm text-slate-600">{[report.url, report.date].filter(Boolean).join(' · ')}</p>
            </div>
            <ReportCsv name="landing-page-check" title="Landing Page Check"
              promo={[report.fixes.length + ' fixes surfaced in this ' + report.device + ' audit.', report.fixes[0]?.title ?? 'Keep this audit to compare against your next release.']} summary={report.device + ' audit · ' + report.fixes.length + ' actionable findings'}
              context={[report.url, report.date, ...sections.map((section) => section.area + ' ' + scoreLabel(section.score))].filter(Boolean).join(' · ')}
              note={(report.device === 'Mobile' ? '' : 'Run a Lighthouse Mobile audit for mobile-specific findings. ') + ranking}
              header={['Area', 'Priority within area', 'Finding', 'What to fix', 'Lighthouse evidence', 'Audit ID', 'Page', 'Device', 'Report date']}
              printHeader={['Priority', 'Finding', 'What to fix', 'Lighthouse evidence']}
              rows={reportRows.map((row, i) => [...row, report.fixes[i].id, report.url, report.device, report.date])}
              printRows={reportRows.map(([area, rank, title, action, evidence]) => [area + ' #' + rank, title, action, evidence])}
            />
          </div>
          {report.device !== 'Mobile' && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">Run a Lighthouse Mobile audit for mobile-specific findings.</p>}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {sections.map(({ area, score, available, icon: Icon }) => {
              const fixes = report.fixes.filter((fix) => fix.area === area);
              return <section key={area} className="min-w-0 rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-semibold"><Icon size={19} aria-hidden="true" />{area}</h3>
                  <span className="text-sm font-semibold text-slate-700">{scoreLabel(score)}</span>
                </div>
                {!fixes.length && <p className="mt-3 text-sm text-slate-600">{available ? 'No automated fixes flagged for this category.' : 'This category was not included in the Lighthouse report.'}</p>}
                <ol className="mt-1 divide-y divide-slate-200">
                  {fixes.map((fix, i) => <li key={fix.id} className="py-3 [overflow-wrap:anywhere]">
                    <h4 className="font-semibold">{i + 1}. {fix.title}</h4>
                    <p className="mt-1 text-sm text-slate-700">{fix.action}</p>
                    <p className="mt-1 text-sm font-medium text-teal-900">{fix.evidence}</p>
                  </li>)}
                </ol>
              </section>;
            })}
          </div>
          <p className="text-sm text-slate-600">{ranking}</p>
        </section>
      )}
    </article>
  );
}
