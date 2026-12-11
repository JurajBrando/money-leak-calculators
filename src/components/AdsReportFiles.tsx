import DatasetFilePromo from '@/components/DatasetFilePromo';
import { useEffect, useState } from 'react';
import { adsFileUrl, listAds, type AdsKind, type AdsPeriod } from '@/lib/ads';
import { humanSize, shortDate } from '@/lib/format';

const KINDS: { id: AdsKind; label: string }[] = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly roll-up' },
];

const SHOWN = 8;

export default function AdsReportFiles() {
  const [kind, setKind] = useState<AdsKind>('weekly');
  const [periods, setPeriods] = useState<AdsPeriod[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    setPeriods([]);
    listAds(kind)
      .then((list) => {
        if (!alive) return;
        setPeriods(list);
        setStatus(list.length ? 'ready' : 'error');
        if (!list.length) setError('The mirror has no files for this period yet.');
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'The file list did not answer.');
        setStatus('error');
      });
    return () => {
      alive = false;
    };
  }, [kind]);

  const [showHistory, setShowHistory] = useState(false);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
          Files you can take
        </h3>
        <span className="font-mono text-[0.75rem] text-slate-500">
          {status === 'ready' ? periods.length + (kind === 'weekly' ? ' weeks' : ' months') + ' in the mirror' : 'reading the mirror'}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {KINDS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => { setKind(item.id); setShowHistory(false); }}
            aria-pressed={item.id === kind}
            className={[
              'rounded-md border px-2.5 py-1 text-[0.8rem] font-medium transition-colors',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800',
              item.id === kind
                ? 'border-teal-800 bg-teal-800 text-white'
                : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900',
            ].join(' ')}
          >
            {item.label}
          </button>
        ))}
      </div>

      {status === 'loading' ? <p className="mt-3 text-[0.88rem] text-slate-500">Reading the mirror...</p> : null}

      {status === 'error' ? (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
          <p className="m-0 text-[0.85rem] text-red-900">{error}</p>
          <a
            href="https://huggingface.co/datasets/najeh-halawani/google-ads-transparency/tree/main/data/weekly"
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-[0.82rem] font-medium text-teal-900 underline underline-offset-2"
          >
            Open the folder by hand
          </a>
        </div>
      ) : null}

      {status === 'ready' ? (
        <>
          <ul className="mt-3 max-h-[24rem] list-none overflow-auto rounded-md border border-slate-200 p-0">
            {(showHistory ? periods : periods.slice(0, SHOWN)).map((period, index) => (
              <li
                key={period.key}
                className="flex items-start justify-between gap-3 border-b border-slate-100 px-3 py-2 last:border-b-0 odd:bg-white even:bg-stone-50/60"
              >
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[0.86rem] font-semibold text-slate-900">
                    {period.label}
                    {index === 0 ? (
                      <span className="ml-1.5 rounded bg-teal-800/10 px-1.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide text-teal-900">
                        newest
                      </span>
                    ) : null}
                  </p>
                  <p className="m-0 mt-0.5 font-mono text-[0.72rem] text-slate-400">
                    {period.files.length} parts &middot; {humanSize(period.size)}
                    {period.updated ? ' \u00b7 posted ' + shortDate(period.updated) : ''}
                  </p>
                </div>
                <div className="flex flex-none flex-wrap justify-end gap-1.5">
                  {period.files.map((file) => (
                    <div className="flex flex-col gap-1" key={file.path}><DatasetFilePromo title={"Google Ads Transparency · " + period.label + " · Part " + file.part} finding="Who was buying ads that week?" detail={period.label + ' · Disclosed advertiser activity in the ' + kind + ' export.'} /><a
                      href={adsFileUrl(file.path)}
                      className="ea-action ea-action-secondary flex-none"
                    >
                      Part {file.part}
                    </a></div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {periods.length > SHOWN ? (
            <button type="button" className="ea-action ea-action-secondary mt-2" onClick={() => setShowHistory(!showHistory)}>{showHistory ? "Show recent reports" : "Show all " + periods.length + " reports"}</button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
