import { useState } from 'react';
import ReportPromo from '@/components/ReportPromo';

export default function DatasetFilePromo({ title, finding }: { title: string; finding: string }) {
  const [selected, setSelected] = useState(false);
  return selected ? <ReportPromo title={title} finding={finding} dataset /> :
    <button type="button" className="ea-action ea-action-secondary" onClick={() => setSelected(true)}>Video for this file</button>;
}
