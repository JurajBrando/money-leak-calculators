import ReportCsv from '@/components/ReportCsv';
import { trackTool } from '@/lib/toolAnalytics';
import { useState, type FormEvent } from 'react';
import { buttonClass, inputClass } from './LeadMagnetTool';
import { crewFinishDate, estimateCrew } from '@/lib/crewPlanning';

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const money = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function NumericField({ label, value, set, min = 0, max = 1000000000, step = '0.01' }: {
  label: string;
  value: string;
  set: (value: string) => void;
  min?: number;
  max?: number;
  step?: string;
}) {
  return (
    <label className="grid gap-1">
      {label}
      <input className={inputClass} type="number" required min={min} max={max} step={step} value={value}
        onChange={(event) => set(event.target.value)} />
    </label>
  );
}

type CrewInputs = { people: string; coordination: string; onboarding: string };
const numberCrew = (crew: CrewInputs) => ({ people: +crew.people, coordination: +crew.coordination, onboarding: +crew.onboarding });

function CrewFields({ label, crew, set }: { label: string; crew: CrewInputs; set: (crew: CrewInputs) => void }) {
  return (
    <fieldset className="grid gap-2 rounded-md border border-slate-200 p-3">
      <legend className="px-1 font-semibold">{label}</legend>
      <NumericField label="Crew size" value={crew.people} set={(people) => set({ ...crew, people })} min={1} max={10000} step="1" />
      <NumericField label="Coordination hours per day for the whole crew" value={crew.coordination}
        set={(coordination) => set({ ...crew, coordination })} />
      <NumericField label="One-time onboarding crew-hours" value={crew.onboarding} set={(onboarding) => set({ ...crew, onboarding })} />
    </fieldset>
  );
}

function CrewComparison() {
  const [start, setStart] = useState('');
  const [work, setWork] = useState('');
  const [paid, setPaid] = useState('8');
  const [productive, setProductive] = useState('6');
  const [rate, setRate] = useState('');
  const [current, setCurrent] = useState<CrewInputs>({ people: '4', coordination: '0', onboarding: '0' });
  const [alternative, setAlternative] = useState<CrewInputs>({ people: '5', coordination: '0', onboarding: '0' });
  const [result, setResult] = useState<{ baseline: ReturnType<typeof estimateCrew>; proposed: ReturnType<typeof estimateCrew> }>();
  const [error, setError] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (+productive > +paid) {
      setError('Productive hours per person cannot exceed paid hours.');
      return;
    }
    setResult({
      baseline: estimateCrew(+work, +productive, +paid, +rate, numberCrew(current)),
      proposed: estimateCrew(+work, +productive, +paid, +rate, numberCrew(alternative)),
    });
    trackTool('tool_completed', 'crew-size');
  };
  const timeSaved = result?.baseline && result.proposed ? result.baseline.workdays - result.proposed.workdays : null;
  const costChange = result?.baseline && result.proposed ? result.proposed.laborCost - result.baseline.laborCost : null;
  const meaningfulDays = timeSaved === null ? null : Math.abs(timeSaved) < 0.000000001 ? 0 : timeSaved;

  return (
    <>
      <form className="grid max-w-3xl gap-4 rounded-lg border border-slate-200 bg-white p-5"
        onChange={() => { setResult(undefined); setError(''); }} onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">Start date
            <input type="date" className={inputClass} required value={start} onChange={(event) => setStart(event.target.value)} />
          </label>
          <NumericField label="Remaining productive work hours" value={work} set={setWork} min={0.01} />
          <NumericField label="Paid hours per person per day" value={paid} set={setPaid} min={0.01} max={24} />
          <NumericField label="Productive hours per person per day before crew coordination" value={productive} set={setProductive} min={0.01} max={24} />
          <NumericField label="Labor cost per paid hour" value={rate} set={setRate} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <CrewFields label="Current crew" crew={current} set={setCurrent} />
          <CrewFields label="Alternative crew" crew={alternative} set={setAlternative} />
        </div>
        <p className="text-sm text-slate-600">Count coordination and training time across everyone involved. Brooks’s law describes how these demands can make a late software project later. Enter your own estimates to test the same trade-off for this job.</p>
        <p className="text-sm text-slate-600">This estimate assumes the work can be shared, the crew works Monday–Friday without holidays, and the final day’s labor cost is prorated. Use one currency throughout.</p>
        <div><button className={buttonClass}>Compare crews</button></div>
        {error && <p role="alert" className="text-red-800">{error}</p>}
      </form>
      {result && (
        <section className="mt-4 rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="mb-2 text-lg font-bold">Crew comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{['Scenario', 'Net crew-hours per day', 'Working days', 'Estimated finish', 'Labor cost'].map((label) =>
                <th scope="col" className="border-b p-2" key={label}>{label}</th>)}</tr></thead>
              <tbody>{([['Current', current, result.baseline], ['Alternative', alternative, result.proposed]] as const).map(([label, crew, estimate]) => (
                <tr key={label}>
                  <th scope="row" className="border-b p-2">{label} ({crew.people})</th>
                  {estimate ? <>
                    <td className="border-b p-2">{number.format(estimate.capacity)}</td>
                    <td className="border-b p-2">{number.format(estimate.workdays)}</td>
                    <td className="border-b p-2">{crewFinishDate(start, estimate.workdays)}</td>
                    <td className="border-b p-2">{money.format(estimate.laborCost)}</td>
                  </> : <td colSpan={4} className="border-b p-2">Coordination uses all available productive hours.</td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
          {meaningfulDays !== null && costChange !== null && (
            <p role="status" className="mt-3 font-semibold">{meaningfulDays > 0
              ? number.format(meaningfulDays) + (meaningfulDays === 1 ? ' working day saved · ' : ' working days saved · ') +
                (costChange >= 0 ? money.format(costChange / meaningfulDays) + ' extra labor cost per working day saved'
                  : money.format(-costChange / meaningfulDays) + ' labor savings per working day saved')
              : meaningfulDays < 0 ? 'The alternative takes ' + number.format(-meaningfulDays) + (meaningfulDays === -1 ? ' more working day.' : ' more working days.')
                : 'The alternative saves no working time.'}</p>
          )}
          <div className="mt-3"><ReportCsv name="crew-size-comparison" promo={[timeSaved === null ? 'Can this crew finish the work?' : Math.abs(timeSaved).toFixed(1) + ' working days ' + (timeSaved < 0 ? 'longer' : 'saved') + ' with the alternative crew.', 'Compare finish dates and the labor bill side by side.']} rows={[
            ['Start date', start], ['Remaining work hours', work], ['Paid hours per person', paid],
            ['Productive hours per person', productive], ['Labor cost per hour', rate],
            ...([['Current', current, result.baseline], ['Alternative', alternative, result.proposed]] as const).flatMap(([label, crew, estimate]) => [
              [label + ' crew size', crew.people], [label + ' daily coordination hours', crew.coordination],
              [label + ' one-time onboarding hours', crew.onboarding],
              [label + ' net crew-hours per day', estimate ? String(estimate.capacity) : 'Unavailable'],
              [label + ' working days', estimate ? estimate.workdays.toFixed(2) : 'Unavailable'],
              [label + ' finish date', estimate ? crewFinishDate(start, estimate.workdays) : 'Unavailable'],
              [label + ' labor cost', estimate ? estimate.laborCost.toFixed(2) : 'Unavailable'],
            ]),
            ['Working days saved', meaningfulDays?.toFixed(2) ?? 'Unavailable'],
            ['Labor cost change', costChange?.toFixed(2) ?? 'Unavailable'],
            ['Extra labor cost per working day saved', meaningfulDays !== null && meaningfulDays > 0 && costChange !== null
              ? (costChange / meaningfulDays).toFixed(2) : 'Unavailable'],
          ]} /></div>
          <p className="mt-2 text-sm text-slate-600">For project crashing, compare the cost per working day saved with the value of finishing sooner. Check that the work being shortened controls the finish date.</p>
        </section>
      )}
    </>
  );
}

function OverheadCalculator() {
  const [overhead, setOverhead] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [show, setShow] = useState(false);
  const contribution = +price - +cost;
  const exact = +overhead / contribution;
  const nearest = Math.round(exact);
  const jobs = Math.abs(exact - nearest) <= Number.EPSILON * Math.max(1, exact) * 4 ? nearest : Math.ceil(exact);

  return (
    <section className="mt-6 max-w-3xl rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-bold">How many jobs cover our overhead?</h3>
      <p className="mt-2 text-sm text-slate-600">Use monthly fixed overhead and average revenue and variable cost per job. Include direct labor in variable costs if it changes with each job.</p>
      <form className="mt-4 grid gap-3" onSubmit={(event) => { event.preventDefault(); setShow(true); trackTool('tool_completed', 'jobs-to-cover-overhead'); }} onChange={() => setShow(false)}>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumericField label="Monthly fixed overhead" value={overhead} set={setOverhead} />
          <NumericField label="Average revenue per job" value={price} set={setPrice} />
          <NumericField label="Average variable cost per job" value={cost} set={setCost} />
        </div>
        <div><button className={buttonClass}>Calculate jobs to break even</button></div>
      </form>
      {show && <div role="status" className="mt-3 rounded-md bg-teal-50 p-3">
        <p className="font-semibold">{contribution > 0.000000001
          ? number.format(jobs) + (jobs === 1 ? ' job' : ' jobs') + ' per month to cover overhead.'
          : 'These jobs do not generate positive contribution at the current price and cost.'}</p>
        <p className="text-sm">Contribution per job is {money.format(contribution)}.</p>
        <div className="mt-2"><ReportCsv name="overhead-break-even" promo={[contribution > 0.000000001 ? jobs + ' jobs to cover your monthly overhead.' : 'Each job leaves too little to cover overhead.', 'See what each booking contributes after variable costs.']} label="Download break-even CSV" rows={[
          ['Monthly fixed overhead', overhead], ['Average revenue per job', price], ['Average variable cost per job', cost],
          ['Contribution per job', contribution.toFixed(2)], ['Jobs to break even', contribution > 0.000000001 ? String(jobs) : 'Unavailable'],
        ]} /></div>
      </div>}
    </section>
  );
}

export default function CrewSizeTool() {
  return (
    <article className="mt-6">
      <header className="mb-5">
        <h2 className="text-2xl font-bold text-slate-950">Will adding another person help us finish sooner?</h2>
        <p className="mt-2 text-slate-600">Compare crew sizes by finish date, labor cost, and cost per day saved. No signup. Your entries stay in this browser.</p>
      </header>
      <CrewComparison />
      <OverheadCalculator />
    </article>
  );
}
