import { useEffect, useState } from 'react';
import type { ResourceCommand, ResourceDef } from '@/lib/resources';
import DomainDatasets from '@/components/DomainDatasets';
import OvertureHighlights from '@/components/OvertureHighlights';
import OvertureFiles from '@/components/OvertureFiles';
import AdsReportFiles from '@/components/AdsReportFiles';
import WdcFiles from '@/components/WdcFiles';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      /* clipboard unavailable; the code block can be selected by hand */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[0.75rem] font-medium text-slate-700 transition hover:border-slate-400 hover:bg-stone-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function Command({ command }: { command: ResourceCommand }) {
  return (
    <li className="rounded-md border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[0.9rem] font-semibold text-slate-900">{command.label}</span>
        <CopyButton text={command.code} />
      </div>
      <p className="m-0 mt-1 text-[0.82rem] leading-relaxed text-slate-600">{command.note}</p>
      <pre className="mt-2 overflow-x-auto rounded-md bg-slate-900 px-3 py-2.5 font-mono text-[0.76rem] leading-relaxed text-stone-100">
        <code>{command.code}</code>
      </pre>
    </li>
  );
}

export default function ResourceView({ resource }: { resource: ResourceDef }) {
  const primary = resource.links[0];
  const browse = resource.links[1];
  const rest = resource.panel ? resource.links.slice(1) : resource.links.slice(2);

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <header className="max-w-[62ch]">
        <p className="m-0 mb-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
          Free resource &middot; {resource.name}
        </p>
        <h2 className="text-balance text-[clamp(1.5rem,4.2vw,2.1rem)] font-semibold leading-[1.15] text-slate-900">
          {resource.title}
        </h2>
        <p className="mt-2 text-[1rem] leading-relaxed text-slate-600">{resource.intro}</p>
      </header>

      {resource.panel === 'overture' ? <OvertureHighlights /> : null}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Get it
          </h3>

          {resource.panel ? (
            <>
              <div className="mt-3">
                {resource.panel === 'overture' ? (
                  <OvertureFiles />
                ) : resource.panel === 'dnsniffer' ? (
                  <DomainDatasets />
                ) : resource.panel === 'ads' ? (
                  <AdsReportFiles />
                ) : (
                  <WdcFiles />
                )}
              </div>
              <p className="m-0 mt-5 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Or use it on the site
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a
                  href={primary.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-teal-800 px-[18px] py-2 text-[0.92rem] font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
                >
                  {primary.label}
                </a>
              </div>
              <p className="m-0 mt-2 text-[0.82rem] text-slate-500">{primary.note}</p>
            </>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href={primary.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md bg-teal-800 px-[18px] py-2.5 font-semibold text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
                >
                  {primary.label}
                </a>
                <a
                  href={browse.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-teal-800 px-[18px] py-2.5 font-semibold text-teal-900 transition-colors hover:bg-teal-800/5"
                >
                  {browse.label}
                </a>
              </div>
              <p className="m-0 mt-2 text-[0.82rem] text-slate-500">{primary.note}</p>
            </>
          )}

          {resource.commands && resource.commands.length ? (
            <>
              <h3 className="m-0 mt-6 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                {resource.commandsTitle ?? 'Copy it to disk'}
              </h3>
              <ul className="mt-2 flex list-none flex-col gap-2.5 p-0">
                {resource.commands.map((command) => (
                  <Command key={command.label} command={command} />
                ))}
              </ul>
            </>
          ) : null}

          {resource.caution ? (
            <div className="mt-4 rounded-md border-l-2 border-amber-500 bg-amber-50/70 px-3 py-2.5">
              <p className="m-0 text-[0.82rem] leading-relaxed text-amber-900">{resource.caution}</p>
            </div>
          ) : null}

          {resource.uses && resource.uses.length ? (
            <>
              <h3 className="m-0 mt-6 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                {resource.usesTitle ?? 'What it is for'}
              </h3>
              <ul className="mt-2 flex list-none flex-col gap-1.5 p-0">
                {resource.uses.map((use) => (
                  <li key={use} className="flex gap-2 text-[0.86rem] leading-relaxed text-slate-700">
                    <span aria-hidden="true" className="mt-[0.55rem] h-1 w-1 flex-none rounded-full bg-teal-800" />
                    <span>{use}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <h3 className="m-0 mt-6 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Where else to look
          </h3>
          <ul className="mt-2 flex list-none flex-col gap-2.5 p-0">
            {rest.map((link) => (
              <li key={link.href} className="text-[0.88rem] leading-relaxed">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-teal-900 underline underline-offset-2"
                >
                  {link.label}
                </a>
                <span className="text-slate-600"> &mdash; {link.note}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-[9rem]">
          <div>
            <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              What you are getting
            </h3>
            <dl className="mt-2 flex flex-col gap-2">
              {resource.facts.map((fact) => (
                <div key={fact.label} className="flex flex-col">
                  <dt className="font-mono text-[0.7rem] uppercase tracking-wide text-slate-400">
                    {fact.label}
                  </dt>
                  <dd className="m-0 text-[0.86rem] leading-snug text-slate-700">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {resource.datasets && resource.datasets.length ? (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                {resource.datasetsTitle ?? 'What is inside'}
              </h3>
              <dl className="mt-2 flex flex-col gap-2.5">
                {resource.datasets.map((dataset) => (
                  <div key={dataset.label}>
                    <dt className="text-[0.84rem] font-semibold text-slate-900">{dataset.label}</dt>
                    <dd className="m-0 text-[0.82rem] leading-snug text-slate-600">{dataset.note}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <div className="border-t border-slate-200 pt-4 text-[0.82rem] leading-relaxed text-slate-500">
            <p className="m-0">{resource.note ?? 'Free to use, no account.'}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
