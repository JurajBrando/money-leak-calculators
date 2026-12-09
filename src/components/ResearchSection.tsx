import { useState } from 'react';
import type { Research } from '@/lib/calculators';

interface ResearchSectionProps {
  research: Research;
  name: string;
}

export default function ResearchSection({ research, name }: ResearchSectionProps) {
  const { examples, useCases, reviews, video, source, note } = research;
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? reviews : reviews?.slice(0, 4);
  const videoId = video?.url.split('v=')[1]?.split('&')[0];

  return (
    <section aria-labelledby="research-heading" className="border-t border-slate-200 pt-7">
      <p className="m-0 mb-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
        From the {name} site
      </p>
      <h3
        id="research-heading"
        className="text-balance text-[clamp(1.2rem,3vw,1.5rem)] font-semibold leading-snug text-slate-900"
      >
        Examples, use cases, a video introduction and what customers say
      </h3>
      <p className="mt-1.5 max-w-[70ch] text-[0.9rem] leading-relaxed text-slate-600">
        Copied from {source.label}, not written by me.
      </p>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <div className="flex min-w-0 flex-col gap-5">
          {examples && examples.length > 0 && (
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Examples and numbers
              </h4>
              <ul className="m-0 mt-3 flex list-none flex-col p-0">
                {examples.map((example, i) => (
                  <li
                    key={example.title}
                    className="flex gap-3 border-t border-slate-100 py-3 first:border-t-0 first:pt-0 last:pb-0"
                  >
                    <span className="mt-[0.15rem] font-mono text-[0.72rem] font-medium tabular-nums text-teal-800/70">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 text-[0.93rem] font-medium leading-snug text-slate-900">
                        {example.title}
                      </p>
                      <p className="m-0 mt-0.5 text-[0.85rem] leading-relaxed text-slate-600">
                        {example.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {useCases && useCases.length > 0 && (
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Who it is for
              </h4>
              <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
                {useCases.map((useCase) => (
                  <li
                    key={useCase}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[0.82rem] leading-snug text-slate-700"
                  >
                    {useCase}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-5">
        {video ? (
          <a
            href={video.url}
            target="_blank"
            rel="noopener"
            className="group block overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-colors hover:border-slate-300"
          >
            <span className="relative block aspect-video w-full overflow-hidden bg-slate-900">
              {videoId && (
                <img
                  src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                />
              )}
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-sm">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 translate-x-[1px] fill-slate-900">
                    <path d="M8 5.5v13l11-6.5-11-6.5z" />
                  </svg>
                </span>
              </span>
              <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[0.7rem] tabular-nums text-white">
                {video.length}
              </span>
            </span>
            <span className="block p-5">
              <span className="block text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Long-form introduction
              </span>
              <span className="mt-1.5 block text-[0.95rem] font-medium leading-snug text-slate-900">
                {video.title}
              </span>
              <span className="mt-1 block text-[0.82rem] leading-snug text-slate-500">
                {video.channel} on YouTube
              </span>
            </span>
          </a>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-5">
            <p className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Long-form introduction
            </p>
            <p className="m-0 mt-2 text-[0.88rem] leading-relaxed text-slate-600">
              {name} does not link a YouTube channel from {source.label}, so there is no official video to show here.
            </p>
          </div>
        )}

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
              What customers say
            </h4>
            {reviews && reviews.length > 0 && (
              <span className="font-mono text-[0.72rem] tabular-nums text-slate-400">
                {reviews.length}
              </span>
            )}
          </div>
          {reviews && reviews.length > 0 ? (
            <div className="mt-3 flex flex-col gap-3">
              {shown?.map((review) => (
                <figure
                  key={review.quote}
                  className="m-0 rounded-md border-l-2 border-teal-700 bg-slate-50 py-3 pl-3.5 pr-3"
                >
                  <blockquote className="m-0 text-[0.89rem] leading-relaxed text-slate-700">
                    “{review.quote}”
                  </blockquote>
                  <figcaption className="mt-2 text-[0.78rem] font-medium leading-snug text-slate-900">
                    {review.author}
                  </figcaption>
                </figure>
              ))}
              {reviews.length > 4 && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[0.82rem] font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
                >
                  {expanded ? 'Show fewer' : `Show all ${reviews.length} reviews`}
                </button>
              )}
            </div>
          ) : (
            <p className="mt-2 text-[0.85rem] leading-relaxed text-slate-500">
              No customer quotes are published on {source.label}.
            </p>
          )}
        </div>
        </div>
      </div>

      <p className="m-0 mt-4 text-[0.8rem] leading-snug text-slate-500">
        Source:{' '}
        <a
          href={source.url}
          target="_blank"
          rel="noopener"
          className="font-medium text-teal-800 underline decoration-teal-800/30 underline-offset-2 hover:decoration-teal-800"
        >
          {source.label}
        </a>
        {' '}· checked December 2026
      </p>
      {note && (
        <p className="m-0 mt-1.5 max-w-[85ch] text-[0.8rem] leading-snug text-slate-500">
          {note}
        </p>
      )}
    </section>
  );
}
