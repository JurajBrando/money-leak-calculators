import DatasetFilePromo from '@/components/DatasetFilePromo';
import { useEffect, useMemo, useState } from 'react';
import { datasetUrl, dnsStats, listDatasets, type DatasetRow, type DnsStats } from '@/lib/dnsniffer';
import { formatCount, humanSize, shortDate } from '@/lib/format';

const CATEGORIES = [
  { id: 'monitoring', label: 'The whole index' },
  { id: 'newly_detected', label: 'Newly detected' },
  { id: 'tld', label: 'Whole TLDs' },
  { id: 'cert_issuer', label: 'Certificate issuers' },
  { id: 'security', label: 'Security slices' },
];

export default function DomainDatasets() {
  const [category, setCategory] = useState('monitoring');
  const [rows, setRows] = useState<DatasetRow[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [stats, setStats] = useState<DnsStats | null>(null);

  useEffect(() => {
    let alive = true;
    dnsStats()
      .then((value) => {
        if (alive) setStats(value);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    setRows([]);
    setCursor(null);
    listDatasets(category)
      .then((list) => {
        if (!alive) return;
        setRows(list.rows);
        setCursor(list.cursor);
        setStatus('ready');
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'The dataset list did not answer.');
        setStatus('error');
      });
    return () => {
      alive = false;
    };
  }, [category]);

  const loadMore = async () => {
    if (!cursor) return;
    try {
      const list = await listDatasets(category, cursor);
      setRows((current) => [...current, ...list.rows]);
      setCursor(list.cursor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load more.');
    }
  };

  const shown = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(
      (row) =>
        row.name.toLowerCase().includes(term) || (row.description ?? '').toLowerCase().includes(term),
    );
  }, [rows, filter]);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
          Files you can take
        </h3>
        <span className="font-mono text-[0.75rem] text-slate-500">
          {stats
            ? formatCount(stats.domains) + ' domains · ' + formatCount(stats.subdomains) + ' subdomains'
            : 'reading the index'}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(item.id)}
            aria-pressed={item.id === category}
            className={[
              'rounded-md border px-2.5 py-1 text-[0.8rem] font-medium transition-colors',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800',
              item.id === category
                ? 'border-teal-800 bg-teal-800 text-white'
                : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900',
            ].join(' ')}
          >
            {item.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter by name, TLD or issuer"
        className="mt-2 w-full max-w-[22rem] rounded-md border border-slate-300 bg-stone-50 px-2.5 py-1.5 text-[0.85rem] text-slate-900 outline-none focus:border-teal-800"
        aria-label="Filter the dataset list"
      />

      {status === 'loading' ? <p className="mt-3 text-[0.88rem] text-slate-500">Reading the list...</p> : null}

      {status === 'error' ? (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
          <p className="m-0 text-[0.85rem] text-red-900">{error}</p>
          <a
            href="https://dnsniffer.com/datasets"
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-[0.82rem] font-medium text-teal-900 underline underline-offset-2"
          >
            Open the dataset page by hand
          </a>
        </div>
      ) : null}

      {status === 'ready' ? (
        <div className="mt-3">
          <ul className="max-h-[24rem] overflow-auto rounded-md border border-slate-200 p-0">
            {shown.map((row) => (
              <li
                key={row.id}
                className="flex items-start justify-between gap-3 border-b border-slate-100 px-3 py-2 last:border-b-0 odd:bg-white even:bg-stone-50/60"
              >
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[0.86rem] font-semibold text-slate-900">{row.name}</p>
                  <p className="m-0 text-[0.78rem] text-slate-500">{row.description ?? ''}</p>
                  <p className="m-0 mt-0.5 font-mono text-[0.72rem] text-slate-400">
                    {formatCount(row.row_count)} rows &middot; {humanSize(row.file_size)}
                    {row.periodicity ? ' \u00b7 ' + row.periodicity : ''}
                    {row.last_updated ? ' \u00b7 updated ' + shortDate(row.last_updated) : ''}
                  </p>
                </div>
                {row.download_url ? (
                  <div className="flex flex-col gap-1"><DatasetFilePromo title={row.name} finding={formatCount(row.row_count) + " domain records in one file."} detail="Search the names for brands, competitors or lookalikes." /><a
                    href={datasetUrl(row.download_url)}
                    className="ea-action ea-action-secondary flex-none"
                  >
                    Download
                  </a></div>
                ) : (
                  <span className="mt-0.5 flex-none text-[0.72rem] text-slate-400">no file yet</span>
                )}
              </li>
            ))}
          </ul>

          {!shown.length ? (
            <p className="mt-2 text-[0.85rem] text-slate-500">Nothing in this list matches that filter.</p>
          ) : null}

          {cursor ? (
            <button
              type="button"
              onClick={loadMore}
              className="ea-action ea-action-secondary mt-2"
            >
              Load more files
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
