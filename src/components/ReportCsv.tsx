import { Download } from 'lucide-react';
import { downloadToolCsv } from '@/lib/toolCsv';
import { secondaryAction } from '@/lib/toolUi';

export default function ReportCsv({ name, rows, header = ['metric', 'value'], label = 'Download report CSV' }: {
  name: string;
  rows: string[][];
  header?: string[];
  label?: string;
}) {
  return (
    <button className={secondaryAction} type="button" onClick={() => downloadToolCsv(name + '.csv', header, rows)}>
      <Download size={16} aria-hidden="true" /> {label}
    </button>
  );
}
