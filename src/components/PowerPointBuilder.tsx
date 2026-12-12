import ReportCsv from '@/components/ReportCsv';
import { useState, type FormEvent } from 'react';
import { buttonClass, inputClass } from './LeadMagnetTool';

const fields = [
  { key: 'audience', label: 'Client or audience', max: 100 },
  { key: 'title', label: 'Deck title', max: 100 },
  { key: 'context', label: 'Goal', report: 'What was checked', max: 280 },
  { key: 'points', label: 'Work included, one item per line', report: 'Findings and source references, one per line', max: 800 },
  { key: 'details', label: 'Timeline and price', report: 'Evidence dates and limitations', max: 360 },
  { key: 'next', label: 'Next step', max: 280 },
] as const;
type Field = typeof fields[number]['key'];
const empty: Record<Field, string> = { audience: '', title: '', context: '', points: '', details: '', next: '' };

export default function PowerPointBuilder() {
  const [report, setReport] = useState(false);
  const [values, setValues] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const download = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setDone(false);
    if (Object.values(values).some((value) => !value.trim())) {
      setError('Fill in each field to build the full deck.');
      return;
    }
    const items = values.points.split(/\r?\n/).map((text) => text.trim()).filter(Boolean);
    if (items.length > 10 || items.some((item) => item.length > 160)) {
      setError('Enter up to 10 items with no more than 160 characters per line.');
      return;
    }
    setBusy(true);
    try {
      const { default: PptxGenJS } = await import('pptxgenjs');
      const deck = new PptxGenJS();
      deck.layout = 'LAYOUT_WIDE';
      deck.title = values.title.trim();
      deck.subject = report ? 'Brand protection review' : 'Service proposal';
      const page = (heading: string) => {
        const slide = deck.addSlide();
        slide.background = { color: 'F5F5F4' };
        slide.addText('EfficientAds', { x: 0.7, y: 0.45, w: 4, h: 0.35, fontFace: 'Arial', fontSize: 15, bold: true, color: '0F766E', margin: 0 });
        slide.addText(heading, { x: 0.7, y: 1.15, w: 11.9, h: 1.45, fontFace: 'Arial', fontSize: 36, bold: true, color: '0F172A', margin: 0, valign: 'middle' });
        return slide;
      };
      const paragraph = (heading: string, text: string) => {
        page(heading).addText(text, { x: 0.7, y: 2.85, w: 11.75, h: 3.8, fontFace: 'Arial', fontSize: 21, color: '334155', margin: 0, valign: 'top', breakLine: false });
      };
      paragraph(values.title.trim(), values.audience.trim());
      paragraph(report ? 'What was checked' : 'Project goal', values.context.trim());
      const heading = report ? 'Findings and sources' : 'Work included';
      for (let offset = 0; offset < items.length; offset += 5) {
        const slide = page(offset ? heading + ' (continued)' : heading);
        items.slice(offset, offset + 5).forEach((item, index) => {
          slide.addText(item, { x: 0.8, y: 2.65 + index * 0.8, w: 11.65, h: 0.76,
            fontFace: 'Arial', fontSize: 17, color: '334155', margin: 0, valign: 'top', bullet: { indent: 18 } });
        });
      }
      paragraph(report ? 'Evidence dates and limitations' : 'Timeline and price', values.details.trim());
      paragraph('Next step', values.next.trim());
      const slug = values.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
      await deck.writeFile({ fileName: (slug || 'efficientads-deck') + '.pptx' });
      setDone(true);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not create the PowerPoint.');
    } finally { setBusy(false); }
  };

  return (
    <article className="mt-6 max-w-3xl">
      <h2 className="text-2xl font-bold">Editable PowerPoint Builder</h2>
      <p className="mt-2 text-slate-600">Turn a client brief or brand protection findings into editable PowerPoint slides. Your text stays in the browser.</p>
      <form className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-5" onSubmit={(event) => { void download(event); }}>
        <label className="grid gap-1">Deck type
          <select className={inputClass} disabled={busy} value={report ? 'report' : 'proposal'} onChange={(event) => {
            setReport(event.target.value === 'report'); setDone(false);
          }}>
            <option value="proposal">Client proposal</option>
            <option value="report">Brand protection report</option>
          </select>
        </label>
        {fields.map((field) => (
          <label key={field.key} className="grid gap-1">
            {report && 'report' in field ? field.report : field.label}
            {field.max > 100
              ? <textarea className={inputClass} rows={field.key === 'points' ? 5 : 3} maxLength={field.max} required disabled={busy} value={values[field.key]}
                  onChange={(event) => { setValues({ ...values, [field.key]: event.target.value }); setDone(false); }} />
              : <input className={inputClass} maxLength={field.max} required disabled={busy} value={values[field.key]}
                  onChange={(event) => { setValues({ ...values, [field.key]: event.target.value }); setDone(false); }} />}
          </label>
        ))}
        <div><button className={buttonClass} disabled={busy}>{busy ? 'Building slides…' : 'Download editable PowerPoint'}</button></div>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        {done && <div className="grid gap-2">
          <p role="status">PowerPoint download started.</p>
          <div><ReportCsv name="powerpoint-brief" title="Editable PowerPoint brief" summary="Your presentation brief is ready to download."
            spec={{ id: 'tool-powerpoint-builder', kind: 'tool', hook: 'Need a polished proposal without rebuilding slides from scratch?',
              resultLabel: 'PRESENTATION BRIEF READY', path: '#tool-powerpoint-builder' }} rows={[
            ['Deck type', report ? 'Brand protection report' : 'Client proposal'],
            ...fields.map((field) => [report && 'report' in field ? field.report : field.label, values[field.key]]),
          ]} /></div>
        </div>}
      </form>
    </article>
  );
}
