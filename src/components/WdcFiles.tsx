import DatasetFilePromo from '@/components/DatasetFilePromo';
import { useMemo, useState } from 'react';
import { WDC_CLASSES, wdcFolder, wdcLookup, wdcPart, wdcSample } from '@/lib/wdc';
import { formatCount } from '@/lib/format';

const PARTS_SHOWN = 10;

export default function WdcFiles() {
  const [active, setActive] = useState(WDC_CLASSES[0].id);
  const current = useMemo(() => WDC_CLASSES.find((item) => item.id === active) ?? WDC_CLASSES[0], [active]);
  const [showAllParts, setShowAllParts] = useState(false);
  const parts = showAllParts ? current.files : Math.min(current.files, PARTS_SHOWN);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
          Pick a class
        </h3>
        <span className="font-mono text-[0.75rem] text-slate-500">December 2024 extraction</span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {WDC_CLASSES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => { setActive(item.id); setShowAllParts(false); }}
            aria-pressed={item.id === active}
            className={[
              'rounded-md border px-2.5 py-1 text-[0.8rem] font-medium transition-colors',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800',
              item.id === active
                ? 'border-teal-800 bg-teal-800 text-white'
                : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900',
            ].join(' ')}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="m-0 mt-3 text-[0.86rem] leading-relaxed text-slate-600">{current.note}</p>
      <p className="m-0 mt-1 font-mono text-[0.72rem] text-slate-400">
        {formatCount(current.hosts)} sites &middot; {formatCount(current.urls)} pages &middot;{' '}
        {formatCount(current.quads)} quads &middot; {current.size} in {current.files} files
      </p>

      <ul className="mt-2 max-h-[16rem] list-none overflow-auto rounded-md border border-slate-200 p-0">
        {Array.from({ length: parts }, (_, index) => (
          <li
            key={index}
            className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-1.5 last:border-b-0 odd:bg-white even:bg-stone-50/60"
          >
            <span className="font-mono text-[0.76rem] text-slate-600">part_{index}.gz</span>
            <a
              href={wdcPart(current.id, index)}
              className="ea-action ea-action-secondary flex-none"
            >
              Download
            </a>
            <DatasetFilePromo key={current.id + index} title={current.label + " web data · Part " + index} finding={current.id === 'Hospital' ? current.hosts.toLocaleString('en-US') + ' hospital websites in one collection.' : current.note} detail={current.id === 'Hospital' ? 'See which procedures hospitals list and where they operate.' : current.urls.toLocaleString('en-US') + ' source pages across the full collection.'} />
          </li>
        ))}
      </ul>

      {current.files > PARTS_SHOWN && <button type="button" className="ea-action ea-action-secondary mt-2" onClick={() => setShowAllParts(!showAllParts)}>{showAllParts ? "Show fewer parts" : "Show all " + current.files + " parts"}</button>}
      <p className="m-0 mt-2 text-[0.8rem] leading-relaxed text-slate-500">
        {current.files > parts ? (
          <>
            Showing {parts} of {current.files} files.{' '}
          </>
        ) : (
          <>That is the whole class. </>
        )}
        <a
          href={wdcFolder(current.id)}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-teal-900 underline underline-offset-2"
        >
          Open the folder
        </a>{' '}
        for the rest, or take the{' '}
        <a
          href={wdcLookup(current.id)}
          className="font-medium text-teal-900 underline underline-offset-2"
        >
          domain lookup
        </a>{' '}
        and the{' '}
        <a
          href={wdcSample(current.id)}
          className="font-medium text-teal-900 underline underline-offset-2"
        >
          sample
        </a>
        .
      </p>
    </div>
  );
}
