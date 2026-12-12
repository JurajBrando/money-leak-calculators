import { segments, evidence, healthcare, type Segment } from '@/lib/offerRouting';
import { useEffect, useRef, useState } from 'react';
import { CALCS } from '@/lib/calculators';
import { TOOLS, type ToolDef } from '@/lib/tools';
import { toolLabel } from '@/lib/labels';
import { reviews, softwarePath } from '@/lib/buyer';
import { offerPages } from '@/lib/offerPages';
import {
  topics,
  estimate,
  type Worksheet,
  type auditPlan,
  type auditOutputs,
  type localReview,
} from '@/lib/businessAudit';
import { AuditCapture } from '@/lib/auditCapture';
import ToolView from './ToolView';
import type { Finding } from '@/lib/siteReport';

type Plan = ReturnType<typeof auditPlan>;
type Outputs = ReturnType<typeof auditOutputs>;
type Local = ReturnType<typeof localReview>;

function ToolDialog({
  tool,
  initial,
  close,
  save,
}: {
  tool: ToolDef;
  initial: string;
  close: () => void;
  save: (text: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const draft = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState(initial);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} className="audit-dialog">
      <div className="audit-bar">
        <b>{tool.name}</b>
        <button type="button" className="ea-secondary" onClick={close}>
          Close without saving
        </button>
      </div>
      <p className="mb-4 text-sm">
        This tool runs separately. Some lookups use external services. Where available, choose “Review for
        audit” after calculating, or enter the result below.
      </p>
      <AuditCapture.Provider
        value={(text) => {
          setNote(text);
          draft.current?.focus();
          draft.current?.scrollIntoView({ block: 'center' });
        }}
      >
        <ToolView tool={tool} />
      </AuditCapture.Provider>
      <section className="decision mt-5">
        <h2>Include a result in the audit</h2>
        <p>
          Check dates, units and sources. Remove names and contact details. Only this text enters the report.
        </p>
        <textarea
          aria-label="Tool finding"
          ref={draft}
          maxLength={1500}
          rows={6}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button
          className="ea-primary"
          type="button"
          disabled={!note.trim()}
          onClick={() => save(note.trim())}
        >
          Add result to report
        </button>
      </section>
    </dialog>
  );
}

export function Builder({
  sheet,
  update,
  local,
  plan,
  outputs,
}: {
  sheet: Worksheet;
  update: (sheet: Worksheet) => void;
  local: Local;
  plan: Plan;
  outputs: Outputs;
}) {
  const [tool, open] = useState<ToolDef>();
  const [filter, search] = useState('');
  const [track, choose] = useState('');
  const [selected, select] = useState('');
  const [catalog, show] = useState(false);
  const fields = sheet.profile;
  const edit = (key: string, value: string) => update({ ...sheet, profile: { ...fields, [key]: value } });
  const questions: Record<string, string> = {
    name: 'Business name',
    market: 'Service and area',
    count: 'Own review count',
    peers: 'Peer counts, separated by commas',
    sample: 'Reviews checked',
    replies: 'Reviews with replies',
  };
  const active = track ? [plan.find((t) => t.id === track) ?? topics.find((t) => t.id === track)!] : plan;
  const segment = fields.segment as Segment;
  const privateClinic = healthcare(segment);
  const products = new Set(active.flatMap((t) => t.products));
  const tools = new Set(active.flatMap((t) => t.tools));
  const query = filter.trim().toLowerCase();
  const all = catalog || (!active.length && !track && !segment) || !!query;
  const matching = CALCS.filter(
    (c) => (all || products.has(c.id)) && [c.name, c.blurb, c.title].join(' ').toLowerCase().includes(query),
  );
  if (!all) matching.sort((a, b) => [...products].indexOf(a.id) - [...products].indexOf(b.id));
  const matchingTools = TOOLS.filter(
    (t) =>
      (all || tools.has(t.id)) && [t.name, toolLabel(t), t.blurb].join(' ').toLowerCase().includes(query),
  );
  const calc = CALCS.find((c) => c.id === selected);
  function remove(id: string) {
    const models = { ...sheet.models };
    delete models[id];
    update({ ...sheet, models });
    if (id === selected) select('');
  }
  return (
    <div className="audit-builder screen-only">
      <section className="decision">
        <h2>Which business are you auditing?</h2>
        <p>
          Use public evidence. Unknowns stay unconfirmed. Never enter patient information or upload patient
          files.
        </p>
        <div className="audit-grid">
          <label>
            Business type
            <select
              value={segment ?? ''}
              onChange={(e) => {
                const profile: Record<string, string> = { ...fields, segment: e.target.value };
                for (const signal of Object.values(evidence).flat()) delete profile[signal.key];
                update({ ...sheet, profile });
                choose('');
                show(false);
                search('');
                select('');
              }}
            >
              <option value="">General assessment</option>
              {Object.entries(segments).map(([v, n]) => (
                <option key={v} value={v}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          {(evidence[segment] ?? []).map(({ key, label, choices }) => (
            <label key={key}>
              {label}
              <select value={fields[key] ?? ''} onChange={(e) => edit(key, e.target.value)}>
                <option value="">Unknown</option>
                {Object.entries(choices).map(([v, n]) => (
                  <option key={v} value={v}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        {segment === 'advertiser' && (
          <p>
            Verify ads in the Meta Ad Library and check attribution tools. For EU or UK campaigns, confirm
            device recognition, visitor ID, email and SMS permissions with HYROS before outreach.
          </p>
        )}
        {privateClinic && (
          <p>
            Use only public listings, services and job postings. Keep private records out of this audit. Use
            fictional figures for illustrations.
          </p>
        )}
      </section>
      <details className="decision">
        <summary>1. Compare the Google listing</summary>
        <p>
          Check comparable businesses in the same service area on the same day. Use up to five peer counts.
          Leave unknown fields blank. Entered counts take precedence over a connected listing for this
          comparison.
        </p>
        <div className="audit-grid">
          {Object.entries(questions).map(([key, title]) => (
            <label key={key}>
              {title}
              <input
                value={fields[key] ?? ''}
                type={['name', 'market', 'peers'].includes(key) ? 'text' : 'number'}
                min="0"
                maxLength={120}
                placeholder={
                  key === 'peers' ? 'e.g. 7, 186, 212' : key === 'count' ? local.count?.toString() : undefined
                }
                onChange={(e) => edit(key, e.target.value)}
              />
            </label>
          ))}
          <label>
            Details and recent photos
            <select value={fields.profile ?? ''} onChange={(e) => edit('profile', e.target.value)}>
              <option value="">Unknown</option>
              <option value="gap">Incomplete or outdated</option>
              <option value="ok">Current</option>
            </select>
          </label>
        </div>
        {local.invalidPeers && <p role="alert">Enter one to five whole peer counts.</p>}
        {local.invalidReplies && (
          <p role="alert">Check the sample size and reply count. They must fit within the total.</p>
        )}
        {local.invalidCount && <p role="alert">Review count must be a nonnegative whole number.</p>}
        <p>
          Profile checklist · {local.checks.length} of 3 checked. One point each for matching or exceeding the
          peer median, replying to all sampled reviews and having current details and photos. This is an
          internal checklist, not a Google ranking.
        </p>
      </details>
      <details className="decision">
        <summary>2. Check business problems across {topics.length} areas</summary>
        <p>
          Mark confirmed issues only. Automatic matches use available findings. Selecting “Skip” excludes a
          recommendation without hiding the underlying evidence.
        </p>
        {topics.map((t) => (
          <label className="audit-question" key={t.id}>
            <span>
              <b>{t.title}</b>
              <br />
              {t.question}
            </span>
            <select
              aria-label={t.title}
              value={sheet.answers[t.id] ?? ''}
              onChange={(e) => update({ ...sheet, answers: { ...sheet.answers, [t.id]: e.target.value } })}
            >
              <option value="">Use available data</option>
              <option value="gap">Yes, confirmed</option>
              <option value="skip">Skip</option>
            </select>
          </label>
        ))}
      </details>
      <details className="decision">
        <summary>3. Add calculations and free tool results</summary>
        <p>
          {CALCS.length} software calculators · {TOOLS.length} free tools. Choose a problem or search the
          whole catalogue. Inputs are kept in this tab until you leave or reset.
        </p>
        <div className="audit-grid">
          <label>
            Problem
            <select
              value={track}
              onChange={(e) => {
                choose(e.target.value);
                show(false);
                search('');
              }}
            >
              <option value="">Suggested by findings</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Search all tools and offers
            <input
              type="search"
              value={filter}
              onChange={(e) => search(e.target.value)}
              placeholder="e.g. HighLevel or invoice"
            />
          </label>
        </div>
        <button
          className="ea-secondary"
          onClick={() => {
            show(!catalog);
            search('');
            choose('');
          }}
        >
          {catalog ? 'Show suggested options' : 'Browse entire catalogue'}
        </button>
        <h3>Software calculators · {matching.length}</h3>
        <div className="audit-chips">
          {matching.map((c) => (
            <button type="button" key={c.id} aria-pressed={c.id === selected} onClick={() => select(c.id)}>
              {c.name}
            </button>
          ))}
        </div>
        {calc && (
          <div className="audit-editor">
            <h3>
              {calc.name} · {calc.title}
            </h3>
            <p>
              {offerPages[calc.id]?.audience}{' '}
              {reviews[calc.id].avoid &&
                'Skip if ' + reviews[calc.id].avoid.charAt(0).toLowerCase() + reviews[calc.id].avoid.slice(1)}
            </p>
            <p>
              Enter all figures to include this model. Use USD for these calculators. Leave a field blank to
              omit the estimate. Enter zero for no extra fees.
            </p>
            <div className="audit-grid">
              {calc.fields.map((f) => (
                <label key={calc.id + f.id}>
                  {f.label} {f.kind === 'money' ? '(USD)' : f.kind === 'pct' ? '(%)' : ''}
                  <input
                    type="number"
                    step="any"
                    min={f.min}
                    max={f.max}
                    value={sheet.models[calc.id]?.[f.id] ?? ''}
                    onChange={(e) =>
                      update({
                        ...sheet,
                        models: {
                          ...sheet.models,
                          [calc.id]: { ...sheet.models[calc.id], [f.id]: e.target.value },
                        },
                      })
                    }
                  />
                  <small>
                    {f.min}–{f.max} {f.hint}
                  </small>
                </label>
              ))}
            </div>
            <p role="status">
              {estimate(calc, sheet.models[calc.id] ?? {})?.amount ??
                'Incomplete or outside limits · excluded from report'}
            </p>
            <button className="ea-secondary" onClick={() => remove(calc.id)}>
              Clear this model
            </button>
          </div>
        )}
        {Object.keys(sheet.models).map((id) => (
          <div key={id}>
            <button className="ea-secondary" onClick={() => select(id)}>
              Edit {CALCS.find((c) => c.id === id)?.name} ·{' '}
              {outputs.estimates.find((c) => c.id === id)?.amount ?? 'Incomplete'}
            </button>
            <button className="underline" onClick={() => remove(id)}>
              Remove
            </button>
          </div>
        ))}
        {privateClinic ? (
          <p>Free tool imports and notes are excluded for healthcare audits.</p>
        ) : (
          <>
            <h3 className="mt-4">Free tools · {matchingTools.length}</h3>
            <div className="audit-chips">
              {matchingTools.map((t) => (
                <button key={t.id} onClick={() => open(t)}>
                  {toolLabel(t)}
                </button>
              ))}
            </div>
            {outputs.notes.map((n) => (
              <div key={n.id}>
                <button className="ea-secondary" onClick={() => open(TOOLS.find((t) => t.id === n.id))}>
                  Edit {n.name}
                </button>
                <button
                  className="underline"
                  onClick={() => update({ ...sheet, notes: { ...sheet.notes, [n.id]: '' } })}
                >
                  Remove
                </button>
              </div>
            ))}
            {tool && (
              <ToolDialog
                tool={tool}
                initial={sheet.notes[tool.id] ?? ''}
                close={() => open(undefined)}
                save={(text) => {
                  update({ ...sheet, notes: { ...sheet.notes, [tool.id]: text } });
                  open(undefined);
                }}
              />
            )}
          </>
        )}
      </details>
    </div>
  );
}

export function LocalScore({ local }: { local: Local }) {
  if (!local.checks.length) return null;
  return (
    <div className="local-score">
      <div>
        <b>Local profile checklist</b>
        <strong>
          {local.score === null ? local.checks.length + ' of 3 checked' : local.score + ' / 100'}
        </strong>
      </div>
      <div>
        {local.count != null && local.median != null && (
          <div className="audit-bars">
            {[
              ['Business', local.count],
              ['Peer median', local.median],
            ].map(([label, n]) => (
              <div key={label}>
                <span>{label}</span>
                <div>
                  <i
                    style={{
                      width: (100 * Number(n)) / Math.max(1, local.count ?? 0, local.median ?? 0) + '%',
                    }}
                  />
                </div>
                <b>{n}</b>
              </div>
            ))}
          </div>
        )}
        {local.checks.map((c) => (
          <p key={c.name}>{c.evidence}</p>
        ))}
        <small>
          Equal weight for peer review volume, replies to all sampled reviews and profile completeness. Score
          shown only with all three. No estimate of ranking or lost jobs.
        </small>
      </div>
    </div>
  );
}

export function AuditResults({
  outputs,
  plan,
  showOffers,
}: {
  outputs: Outputs;
  plan: Plan;
  showOffers: boolean;
}) {
  return (
    <>
      {plan.length > 0 && (
        <section className="decision">
          <h2>Business action plan</h2>
          {plan.map((t) => (
            <article className="audit-task" key={t.id}>
              <h3>{t.title}</h3>
              <p>
                <b>Evidence · </b>
                {t.reason} <small>({t.source})</small>
              </p>
              <p>{t.impact}</p>
              {t.fit && (
                <p>
                  <b>Fit check · </b>
                  {t.fit}
                </p>
              )}
              <p>
                <b>First test · </b>
                {t.action}
              </p>
              {t.id === 'reviews' && !t.publicOnly && (
                <div className="review-sequence">
                  <b>After each completed job</b>
                  <p>
                    Confirm the customer agreed to messages. Check in after the job, then send the same review
                    link regardless of their response. If there is no click, send at most one reminder after a
                    few days. Stop on opt-out. Track requests, reviews and replies separately.
                  </p>
                </div>
              )}
              <div className={showOffers ? 'audit-options' : 'audit-options screen-only'}>
                <p>
                  {t.products.length ? 'Options to compare · ' : 'Check the current setup first.'}
                  {t.products.map((id) => (
                    <a target="_blank" rel="noopener" key={id} href={softwarePath(id)}>
                      {CALCS.find((c) => c.id === id)?.name} ↗{' '}
                    </a>
                  ))}
                </p>
                <p>
                  Free checks ·{' '}
                  {t.tools.map((id) => (
                    <a target="_blank" rel="noopener" key={id} href={'/#' + id}>
                      {TOOLS.find((x) => x.id === id)?.name} ↗{' '}
                    </a>
                  ))}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}
      {outputs.notes.length > 0 && (
        <section className="decision">
          <h2>Free tool results</h2>
          {outputs.notes.map((n) => (
            <div key={n.id} className="audit-task">
              <b>{n.name} · user-reviewed summary</b>
              <p className="whitespace-pre-wrap">{n.text}</p>
            </div>
          ))}
        </section>
      )}
      {outputs.estimates.map((c) => (
        <section className="decision model-page" key={c.id}>
          <small>SCENARIO · USD · SUPPLIED INPUTS</small>
          <h2>{c.name}</h2>
          <p>{c.label}</p>
          <strong>{c.amount}</strong>
          {[
            ['Assumptions', c.inputs],
            ['Breakdown', c.rows],
            ['Sensitivity · one input varied by ±25% within limits', c.cases],
          ].map(([label, rows]) => (
            <div key={String(label)}>
              <h3>{String(label)}</h3>
              {(rows as string[][]).map(([k, v]) => (
                <div className="model-line" key={k}>
                  <span>{k}</span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          ))}
          <p>
            {c.formula} {c.note}
          </p>
          <p>Scenarios can overlap. Do not add these estimates together.</p>
        </section>
      ))}
    </>
  );
}

export function Drafts({
  host,
  sheet,
  update,
  priorities,
  plan,
}: {
  host: string;
  sheet: Worksheet;
  update: (x: Worksheet) => void;
  priorities: Finding[];
  plan: Plan;
}) {
  const [copied, copy] = useState('');
  const p = sheet.profile;
  const company = p.name || host;
  const focus = plan[0];
  const facts = priorities.map((f) => f.name + ' — ' + f.evidence).join('\n');
  const price =
    focus && p.price && +p.price > 0 && Number.isFinite(+p.price)
      ? 'The proposed monthly fee is $' + Number(p.price).toLocaleString('en-US') + ' USD. '
      : '';
  const service =
    focus?.id === 'reviews'
      ? 'I can update the listing, set up review requests after completed jobs and monitor replies each month. '
      : '';
  const clinic = plan.some((t) => t.products.includes('dermis'));
  const drafts = clinic
    ? [
        [
          'Ask permission',
          'Hi, would you like to see a free preview of a branded app for ' +
            company +
            ' using your public website? It can showcase memberships, offers and referrals. No credit card or patient records needed.',
        ],
        [
          'After permission',
          'Here is the Dermis preview page https://dermis.app/book-a-call-2. Use your public clinic website only. Which membership or repeat-visit offer would you want to feature first?',
        ],
      ]
    : healthcare(p.segment)
      ? [
          [
            'Ask permission',
            'Hi, may I send a short assessment of the public booking and front-desk information for ' +
              company +
              '? Please do not share patient details.',
          ],
        ]
      : [
          [
            'Ask permission',
            'Subject: quick question\n\nHi, I’m reviewing ' +
              (p.market || 'businesses in your field') +
              ' and put together a free assessment for ' +
              company +
              '. May I send it over?',
          ],
          [
            'After permission',
            'Thanks for agreeing to take a look. I’ve attached the assessment for ' +
              company +
              '.\n\n' +
              facts +
              (focus ? '\n\n' + focus.impact + ' I suggest this first step. ' + focus.action : '') +
              '\n\n' +
              service +
              price +
              'Would you like me to outline the next steps here?',
          ],
          [
            'After acceptance',
            'Thanks for confirming. Who should approve the work, and which baseline should we use? ' +
              (focus?.id === 'reviews'
                ? 'Please use a manager invitation for the correct business profile. We’ll confirm listing details, review unanswered feedback and agree how to request honest feedback from every eligible customer after a completed job.'
                : 'Let’s confirm the scope, responsible person and reporting date before starting.') +
              ' Please don’t send passwords.',
          ],
        ];
  return (
    <details className="decision screen-only">
      <summary>Private outreach drafts · excluded from print</summary>
      <p>Ask permission first. Review each fact before sharing. No messages are sent.</p>
      {!healthcare(p.segment) && (
        <label>
          Optional service fee per month (USD)
          <input
            type="number"
            min="0"
            value={p.price ?? ''}
            onChange={(e) => update({ ...sheet, profile: { ...p, price: e.target.value } })}
          />
        </label>
      )}
      {drafts.map(([name, body]) => (
        <div key={name} className="audit-task">
          <b>{name}</b>
          <p className="whitespace-pre-wrap">{body}</p>
          <button
            className="ea-secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(body);
                copy(body);
              } catch {
                copy('manual');
              }
            }}
          >
            {copied === body ? 'Copied' : copied === 'manual' ? 'Select the text to copy' : 'Copy draft'}
          </button>
        </div>
      ))}
    </details>
  );
}
