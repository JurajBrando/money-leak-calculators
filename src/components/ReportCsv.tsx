import { Download } from 'lucide-react';
import PrintReport from '@/components/PrintReport';
import { downloadToolCsv } from '@/lib/toolCsv';
import { secondaryAction } from '@/lib/toolUi';

export default function ReportCsv({
  name, title, rows, header = ['metric', 'value'], label = 'Download report CSV', inputs, question, promo, spec, summary, context, note, printHeader, printRows,
}: {
  name: string;
  title?: string;
  rows: string[][];
  header?: string[];
  label?: string;
  inputs?: string[];
  question?: string;
  promo?: [string, string];
  spec?: import('../lib/promoTemplates').PromoStoryInput;
  summary?: string;
  context?: string;
  note?: string;
  printHeader?: string[];
  printRows?: string[][];
}) {
  const reportTitle = title ?? name.replace(/-/g, ' ').replace(/^./, (letter) => letter.toUpperCase());
  return (
    <div className="ea-report-actions print:hidden">
      <button className={secondaryAction} type="button" onClick={() => downloadToolCsv(name + '.csv', header, rows)}>
        <Download size={16} aria-hidden="true" /> {label}
      </button>
      <PrintReport spec={spec} inputs={inputs} question={question} promo={promo} title={reportTitle} rows={printRows ?? rows} header={printHeader ?? header} summary={summary} context={context} note={note} />
    </div>
  );
}
