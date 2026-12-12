import { trackTool } from '@/lib/toolAnalytics';
import { AuditCapture } from '@/lib/auditCapture';
import ReportPromo from '@/components/ReportPromo';
import { useContext, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Printer, X } from 'lucide-react';
import { primaryAction, secondaryAction } from '@/lib/toolUi';

interface PrintReportProps {
  title: string;
  header?: string[];
  rows: string[][];
  inputs?: string[];
  question?: string;
  promo?: [string, string];
  spec?: import('../lib/promoTemplates').PromoStoryInput;
  summary?: string;
  context?: string;
  note?: string;
  label?: string;
  compact?: boolean;
  appendix?: ReactNode;
}

const printLimit = 250;
const displayHeader = (label: string) => label.replace(/_/g, ' ');

export default function PrintReport({
  title,
  header = ['Metric', 'Value'],
  rows,
  inputs, question, promo, spec,
  summary,
  context,
  note,
  label = 'Print / Save as PDF',
  compact = false,
  appendix,
}: PrintReportProps) {
  const capture = useContext(AuditCapture);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [allRows, setAllRows] = useState(false);
  const shown = allRows ? rows : rows.slice(0, printLimit);
  const wide = header.length > 6;

  const metric =
    header[0]?.toLowerCase() === 'metric'
      ? rows.find(
          (row) =>
            row[0] && /^[-+\d\s$€£,.%x/]+(?:\s*(?:per month|per year|hours|days))?$/i.test(row[1] ?? ''),
        )
      : undefined;
  const finding =
    summary || (metric ? metric.join(' · ') : rows.length.toLocaleString() + ' results in the full report.');

  const start = () => {
    flushSync(() => setOpen(true));
    dialog.current?.showModal();
  };
  const close = () => {
    setOpen(false);
    setAllRows(false);
    trigger.current?.focus();
  };

  return (
    <>
      <button ref={trigger} className={secondaryAction + ' print:hidden'} type="button" onClick={start}>
        <Printer size={16} aria-hidden="true" /> {label}
      </button>
      {capture && (
        <button
          type="button"
          className={secondaryAction + ' print:hidden'}
          onClick={() =>
            capture(
              [
                title,
                ...(header.length <= 3 && rows.length <= 25
                  ? rows.map((row) => row.join(' · '))
                  : [
                      summary ||
                        rows.length + ' rows · add your interpretation before including this result.',
                    ]),
              ]
                .join('\n')
                .slice(0, 1500),
            )
          }
        >
          Review for audit
        </button>
      )}
      <ReportPromo spec={spec}
        inputs={inputs} question={question}
        title={title}
        finding={promo?.[0] ?? finding}
        detail={
          promo?.[1] ??
          (metric
            ? 'See how the figures add up in your breakdown.'
            : 'Inside the report: ' + header.slice(0, 3).map(displayHeader).join(', ') + '.')
        }
      />
      {open &&
        createPortal(
          <dialog ref={dialog} onClose={close} className="ea-report-preview" aria-labelledby={titleId}>
            <style media="print">{'@page { margin: 14mm; }'}</style>
            <div className="ea-report-controls">
              {rows.length > printLimit && (
                <label>
                  <input type="checkbox" checked={allRows} onChange={event => setAllRows(event.target.checked)} />
                  {' '}Include all {rows.length.toLocaleString()} loaded rows
                </label>
              )}
              <button type="button" className={primaryAction} autoFocus onClick={() => { trackTool('report_printed'); window.print(); }}>
                <Printer size={16} aria-hidden="true" /> Print / Save as PDF
              </button>
              <button type="button" className={secondaryAction} onClick={() => dialog.current?.close()}>
                <X size={16} aria-hidden="true" /> Close preview
              </button>
            </div>
            <article className={compact ? 'ea-report-document ea-report-compact' : 'ea-report-document'}>
              <header>
                <p className="ea-report-brand">Efficient Ads</p>
                <h1 id={titleId}>{title}</h1>
                {summary && <p className="ea-report-summary">{summary}</p>}
                {context && <p>{context}</p>}
              </header>
              {shown.length === 0 && <p>No results to display.</p>}
              {shown.length > 0 &&
                (wide ? (
                  <ol className="ea-report-records">
                    {shown.map((row, i) => (
                      <li key={i}>
                        <dl>
                          {header.map((name, j) =>
                            row[j] ? (
                              <div key={j}>
                                <dt>{displayHeader(name)}</dt>
                                <dd>{row[j]}</dd>
                              </div>
                            ) : null,
                          )}
                        </dl>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        {header.map((name, i) => (
                          <th scope="col" key={i}>
                            {displayHeader(name)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((row, i) => (
                        <tr key={i}>
                          {header.map((_, j) => (
                            <td key={j}>{row[j]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
              {shown.length < rows.length && (
                <p className="ea-report-note">
                  Showing the first {printLimit} of {rows.length.toLocaleString()} rows. Use the CSV for the
                  remaining rows.
                </p>
              )}
              {note && <p className="ea-report-note">{note}</p>}
              {appendix}
            </article>
          </dialog>,
          document.body,
        )}
    </>
  );
}
