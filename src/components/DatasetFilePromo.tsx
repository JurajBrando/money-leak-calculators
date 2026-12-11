import { useState } from 'react';
import ReportPromo from '@/components/ReportPromo';

export default function DatasetFilePromo({ title, finding, detail }: { title: string; finding: string; detail: string }) {
  const [selected, setSelected] = useState(false);
  return selected ? <ReportPromo title={title} finding={finding} detail={detail} dataset /> :
    <button type="button" className="ea-action ea-action-secondary" onClick={() => setSelected(true)}>Video for this file</button>;
}
