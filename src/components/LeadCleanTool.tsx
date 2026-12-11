import PrintReport from '@/components/PrintReport';
import { useMemo, useState } from 'react';
import { cleanList, type CleanResult } from '@/lib/leadclean';
import { downloadCsv } from '@/lib/docread';
import type { ToolDef } from '@/lib/tools';

const SAMPLE = 'anna.k@northroofs.co.uk\nbob.smith@gmail.com\nanna.k@northroofs.co.uk\ninfo@example.com\nsales@harbourbuild.com\nnot-an-email\n192.168.1.10\nmary@sitecrew.ie';

const badge: Record<string, string> = {
  keep: 'bg-teal-800/10 text-teal-900',
  duplicate: 'bg-slate-200 text-slate-700',
  'free mailbox': 'bg-amber-100 text-amber-900',
};

export default function LeadCleanTool({ tool }: { tool: ToolDef }) {
  const [text, setText] = useState('');
  const [dropFree, setDropFree] = useState(true);
  const [result, setResult] = useState<CleanResult | null>(null);

  const run = () => setResult(cleanList(text, dropFree));

  const kept = useMemo(() => (result ? result.rows.filter((r) => r.verdict === 'keep') : []), [result]);

  const download = () => {
    if (!result) return;
    downloadCsv(
      'clean-list-' + Date.now() + '.csv',
      ['email', 'domain', 'verdict'],
      result.rows.map((r) => [r.email, r.domain, r.verdict]),
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <header className="max-w-[62ch]">
        <p className="m-0 mb-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
          Free tool &middot; {tool.name}
        </p>
        <h2 className="text-balance text-[clamp(1.5rem,4.2vw,2.1rem)] font-semibold leading-[1.15] text-slate-900">
          {tool.title}
        </h2>
        <p className="mt-2 text-[1rem] leading-relaxed text-slate-600">{tool.intro}</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              The list
            </h3>
            <button
              type="button"
              onClick={() => setText(SAMPLE)}
              className="text-[0.8rem] font-medium text-teal-900 underline underline-offset-2"
            >
              Use an example
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={11}
            placeholder={'One email or domain per line, or paste whole CSV rows.\n\nanna.k@northroofs.co.uk\nbob.smith@gmail.com\nnorthroofs.co.uk'}
            className="mt-3 w-full rounded-lg border border-slate-300 bg-stone-50 p-3 font-mono text-[0.82rem] leading-relaxed text-slate-900 outline-none focus:border-teal-800"
          />

          <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-[0.88rem] text-slate-700">
            <input
              type="checkbox"
              checked={dropFree}
              onChange={(e) => setDropFree(e.target.checked)}
              className="h-4 w-4 accent-teal-800"
            />
            Drop free mailboxes (Gmail, Yahoo, Outlook, Seznam...)
          </label>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={run}
              disabled={!text.trim()}
              className="rounded-md bg-teal-800 px-[18px] py-2.5 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
            >
              Clean the list
            </button>
            {result ? (
              <div className="ea-report-actions">
              <button
                type="button"
                onClick={download}
                className="rounded-md border border-teal-800 px-[18px] py-2.5 font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
              >
                Download CSV
              </button>
              <PrintReport promo={[result.dropped + ' addresses flagged before your next send.', result.kept + ' passed the cleanup checks. See each verdict.']} title={tool.title} header={['Email', 'Domain', 'Verdict']}
                rows={result.rows.map((row) => [row.email, row.domain, row.verdict])} />
              </div>
            ) : null}
          </div>

          {result ? (
            <div className="mt-5">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md bg-teal-800/10 px-2.5 py-1 font-mono text-[0.75rem] text-teal-900">
                  {result.kept} to keep
                </span>
                <span className="rounded-md bg-slate-200 px-2.5 py-1 font-mono text-[0.75rem] text-slate-700">
                  {result.dropped} flagged
                </span>
                {result.reasons.map((r) => (
                  <span
                    key={r.reason}
                    className="rounded-md bg-stone-100 px-2.5 py-1 font-mono text-[0.75rem] text-slate-600"
                  >
                    {r.count} &times; {r.reason}
                  </span>
                ))}
              </div>

              <div className="mt-3 max-h-[28rem] overflow-auto rounded-md border border-slate-200">
                <table className="w-full border-collapse text-[0.85rem]">
                  <thead className="sticky top-0">
                    <tr>
                      <th className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700">
                        Address
                      </th>
                      <th className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700">
                        Domain
                      </th>
                      <th className="border-b border-slate-200 bg-stone-50 px-2 py-1.5 text-left font-semibold text-slate-700">
                        Verdict
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row, i) => (
                      <tr key={i} className="odd:bg-white even:bg-stone-50/60">
                        <td className="px-2 py-1.5 font-mono text-[0.8rem] text-slate-900">
                          {row.email || row.domain}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-[0.8rem] text-slate-500">{row.domain}</td>
                        <td className="px-2 py-1.5">
                          <span
                            className={[
                              'rounded px-1.5 py-0.5 font-mono text-[0.7rem] uppercase tracking-wide',
                              badge[row.verdict] ?? 'bg-red-50 text-red-800',
                            ].join(' ')}
                          >
                            {row.verdict}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[0.8rem] text-slate-500">
                {kept.length} rows will go into the CSV. Nothing was sent anywhere to produce this.
              </p>
            </div>
          ) : null}
        </section>

        <aside className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-[9rem]">
          <div>
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              What comes back
            </h3>
            <ul className="mt-2 flex list-none flex-col gap-2 p-0">
              {tool.outputs.map((o) => (
                <li key={o} className="flex gap-2 text-[0.9rem] text-slate-700">
                  <span aria-hidden className="text-teal-800">
                    &bull;
                  </span>
                  {o}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              What it cannot know
            </h3>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">
              A browser cannot ask whether a mailbox exists, so this flags what is wrong with the address, not
              whether it will bounce. Placeholder domains and IP addresses are dropped; real domains are kept.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">The list stays in this tab. No upload, no key, no account.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
