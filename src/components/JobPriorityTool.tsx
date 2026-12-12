import ReportPromo from '@/components/ReportPromo';
import { trackTool } from '@/lib/toolAnalytics';
import { secondaryAction } from '@/lib/toolUi';
import { useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { buttonClass, inputClass } from './LeadMagnetTool';
import { downloadToolCsv } from '@/lib/toolCsv';

const worksheetRows = 8;
const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const headers = ['Job or appointment', 'Revenue', 'Variable costs', 'Hours', 'Contribution', 'Contribution / hour'];

type Job = { id: number; name: string; revenue: string; costs: string; hours: string };
type RankedJob = { job: Job; contribution: number; rate: number };

const emptyJob = (id: number): Job => ({ id, name: '', revenue: '', costs: '', hours: '' });

function JobTable({ jobs, resource, blank = false }: { jobs: RankedJob[]; resource: string; blank?: boolean }) {
  const count = blank ? worksheetRows : jobs.length;
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead><tr>{headers.map((header) => (
        <th key={header} scope="col" className="border border-slate-400 p-2">{header === 'Hours' ? resource : header}</th>
      ))}</tr></thead>
      <tbody>{Array.from({ length: count }, (_, index) => {
        const ranked = jobs[index];
        const cells = ranked ? [
          ranked.job.name, number.format(+ranked.job.revenue), number.format(+ranked.job.costs), number.format(+ranked.job.hours),
          number.format(ranked.contribution), number.format(ranked.rate),
        ] : headers.map(() => '');
        return <tr key={ranked?.job.id ?? index}>{cells.map((cell, column) => (
          <td key={column} className="h-9 break-words border border-slate-400 p-2">{cell}</td>
        ))}</tr>;
      })}</tbody>
    </table>
  );
}

export default function JobPriorityTool() {
  const [resource, setResource] = useState('Crew hours');
  const [jobs, setJobs] = useState(() => [emptyJob(1), emptyJob(2)]);
  const [ranked, setRanked] = useState<RankedJob[]>([]);
  const [error, setError] = useState('');
  const [printMode, setPrintMode] = useState<'blank' | 'filled'>();
  const [nextId, setNextId] = useState(3);

  const update = (id: number, field: Exclude<keyof Job, 'id'>, value: string) => {
    setJobs(jobs.map((job) => job.id === id ? { ...job, [field]: value } : job));
    setRanked([]);
    setError('');
  };

  const rank = (event: FormEvent) => {
    event.preventDefault();
    const entered = jobs.filter(({ name, revenue, costs, hours }) => name.trim() || revenue || costs || hours);
    if (!entered.length) {
      setError('Enter at least one job or appointment.');
      return;
    }
    const invalid = entered.find(({ name, revenue, costs, hours }) =>
      !name.trim() || !revenue || !costs || !hours
      || ![revenue, costs, hours].every((value) => Number.isFinite(+value))
      || +revenue < 0 || +costs < 0 || +hours <= 0);
    if (invalid) {
      setError('Enter a name, revenue, variable costs, and hours greater than zero for row ' + (jobs.indexOf(invalid) + 1) + '.');
      return;
    }
    setError('');
    setRanked(entered.map((job) => {
      const contribution = +job.revenue - +job.costs;
      return { job, contribution, rate: contribution / +job.hours };
    }).sort((a, b) => b.rate - a.rate));
    trackTool('tool_completed');
  };

  const print = (mode: 'blank' | 'filled') => {
    flushSync(() => setPrintMode(mode));
    try { trackTool('report_printed'); window.print(); } finally { setPrintMode(undefined); }
  };

  return (
    <article className="mt-6">
      <header className="mb-5">
        <h2 className="text-2xl font-bold text-slate-950">Which jobs should you take first?</h2>
        <p className="mt-2 text-slate-600">Rank jobs or appointments by the contribution they earn per hour of your scarcest resource. No signup. Your entries stay in this browser.</p>
      </header>
      <form className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5" onSubmit={rank}>
        <label className="grid max-w-xs gap-1 font-semibold">
          Time constraint
          <select className={inputClass} value={resource} onChange={(event) => {
            setResource(event.target.value); setRanked([]); setError('');
          }}>
            <option>Crew hours</option>
            <option>Treatment-room hours</option>
            <option>Equipment hours</option>
            <option>Other constrained hours</option>
          </select>
        </label>
        <p className="text-sm text-slate-600">Use one currency and the same resource for every row. Include costs that change when you accept the job, such as materials, commissions, and incremental labor.</p>
        {jobs.map((job, index) => (
          <fieldset key={job.id} className="grid gap-2 rounded-md border border-slate-200 p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end">
            <legend className="px-1 text-sm font-semibold">Job {index + 1}</legend>
            <label className="grid gap-1 text-sm">Name
              <input className={inputClass} maxLength={54} value={job.name} onChange={(event) => update(job.id, 'name', event.target.value)} />
            </label>
            {([['revenue', 'Revenue'], ['costs', 'Variable costs'], ['hours', 'Constrained hours']] as const).map(([field, label]) => (
              <label key={field} className="grid gap-1 text-sm">{label}
                <input className={inputClass} type="number" min={field === 'hours' ? '0.01' : '0'} step="0.01" value={job[field]}
                  onChange={(event) => update(job.id, field, event.target.value)} />
              </label>
            ))}
            {jobs.length > 1 && <button type="button" className={secondaryAction} aria-label={'Remove job ' + (index + 1)}
              onClick={() => { setJobs(jobs.filter((entry) => entry.id !== job.id)); setRanked([]); setError(''); }}>Remove</button>}
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-3">
          <button className={buttonClass}>Rank jobs</button>
          <button type="button" disabled={jobs.length >= worksheetRows} className={secondaryAction}
            onClick={() => { setJobs([...jobs, emptyJob(nextId)]); setNextId(nextId + 1); }}>Add job</button>
          <button type="button" className={secondaryAction} onClick={() => print('blank')}>Print blank worksheet</button>
        </div>
        {jobs.length >= worksheetRows && <p className="text-sm text-slate-600">Eight jobs fit on one worksheet.</p>}
        {error && <p role="alert" className="text-red-800">{error}</p>}
      </form>
      {ranked.length > 0 && (
        <section className="mt-5 grid gap-3 rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-lg font-bold">Job ranking</h3>
          <p role="status">{ranked[0].rate > 0
            ? ranked[0].job.name + ' ranks first at ' + number.format(ranked[0].rate) + ' per constrained hour.'
            : 'No entered job has a positive contribution.'}</p>
          <div className="overflow-x-auto"><JobTable jobs={ranked} resource={resource} /></div>
          <p className="text-sm text-slate-600">Review low or negative contributions before quoting. Check deadlines and whether the jobs fit your available hours before committing.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={buttonClass} onClick={() => print('filled')}>Print / Save as PDF</button>
            <button type="button" className={secondaryAction} onClick={() => downloadToolCsv('job-priority.csv',
              [...headers.slice(0, 3), resource, ...headers.slice(4)],
              ranked.map(({ job, contribution, rate }) => [job.name, job.revenue, job.costs, job.hours, contribution.toFixed(2), rate.toFixed(2)]))}>Download ranking CSV</button>
            <ReportPromo detail="Rank jobs by their contribution per constrained hour." title="Job priority ranking"
              finding={ranked[0].rate > 0 ? "Top contribution per constrained hour: " + number.format(ranked[0].rate) : "No entered job has a positive contribution."}
              spec={{ id: 'tool-job-priority', kind: 'tool', query: resource, resultLabel: 'TOP CONTRIBUTION RATE' }} />
            <a className="px-2 py-2 text-teal-900 underline" href={resource === 'Treatment-room hours' ? '#dermis' : '#quoteiq'}>
              {resource === 'Treatment-room hours' ? 'Explore Dermis' : 'Explore QuoteIQ'}
            </a>
          </div>
        </section>
      )}
      {printMode && (
        <section className="tool-print-report hidden print:block">
          <h2 className="text-xl font-bold">EfficientAds Job Priority Worksheet</h2>
          <p className="my-2 text-sm">Date: ____________ &nbsp; Currency: ____________ &nbsp; Time constraint: {resource}</p>
          <p className="mb-3 text-sm">Subtract variable costs from revenue, then divide by the hours required on the constrained resource. Rank highest contribution per hour first.</p>
          <JobTable jobs={printMode === 'filled' ? ranked : []} resource={resource} blank={printMode === 'blank'} />
          <p className="mt-3 text-sm">Before scheduling, check available hours, deadlines, and jobs with negative contribution.</p>
          <p className="mt-3 text-sm">Next action: _________________________________________________________________</p>
        </section>
      )}
    </article>
  );
}
