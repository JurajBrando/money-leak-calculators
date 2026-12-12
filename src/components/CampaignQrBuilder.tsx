import ReportCsv from '@/components/ReportCsv';
import { trackTool } from '@/lib/toolAnalytics';
import { useState, type FormEvent } from 'react';

import { fieldClass as inputClass, primaryAction as actionClass, secondaryAction } from '@/lib/toolUi';
const tags = [
  { key: 'utm_source', label: 'Source', placeholder: 'newsletter', required: true },
  { key: 'utm_medium', label: 'Medium', placeholder: 'email', required: true },
  { key: 'utm_campaign', label: 'Campaign', placeholder: 'winter-sale', required: true },
  { key: 'utm_content', label: 'Content (optional)', placeholder: 'footer-banner' },
  { key: 'utm_term', label: 'Term (optional)', placeholder: 'running shoes' },
  { key: 'utm_id', label: 'Campaign ID (optional)', placeholder: 'winter-2026' },
];

export default function CampaignQrBuilder() {
  const [destination, setDestination] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ link: string; png: string }>();
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const clear = () => {
    setResult(undefined);
    setError('');
    setCopyStatus('');
  };

  const build = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    clear();
    let url: URL;
    try {
      url = new URL(destination.trim());
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error();
    } catch {
      setError('Enter a full HTTP or HTTPS destination URL without credentials.');
      return;
    }

    const campaign = new URLSearchParams();
    for (const { key, required } of tags) {
      const value = values[key]?.trim();
      if (required && !value) {
        setError('Enter a source, medium, and campaign.');
        return;
      }
      if (value) campaign.set(key, value);
    }
    const knownTags = new Set(tags.map(({ key }) => key));
    // Preserve the original encoding of unrelated query parameters.
    const retained = url.search.slice(1).split('&').filter((part) => {
      const key = new URLSearchParams(part).keys().next().value;
      return part && (!key || !knownTags.has(key.toLowerCase()));
    });
    url.search = [...retained, campaign.toString()].join('&');
    setBusy(true);
    try {
      const { default: qr } = await import('qrcode');
      const png = await qr.toDataURL(url.href, { scale: 12, margin: 4, errorCorrectionLevel: 'M' });
      setResult({ link: url.href, png });
      trackTool('tool_completed', 'campaign-qr');
    } catch (problem) {
      const lengthError = problem instanceof Error && /too big|too long|amount of data/i.test(problem.message);
      setError(lengthError ? 'The tagged URL is too long for a QR code. Try a shorter URL or shorter tag values.'
        : 'Could not generate the QR code. Try building it again.');
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.link);
      setCopyStatus('Link copied.');
    } catch {
      setCopyStatus('Select the campaign link to copy it manually.');
    }
  };

  return (
    <section className="mb-6 max-w-3xl rounded-lg border border-slate-200 bg-white p-5" aria-labelledby="campaign-qr-title">
      <h3 id="campaign-qr-title" className="text-xl font-bold">Build a UTM link and QR code</h3>
      <p className="mt-2 text-sm text-slate-600">Create a tagged link for a campaign, flyer, or sign. The QR code is generated in your browser.</p>
      <form className="mt-4 grid gap-3" onSubmit={build}>
        <fieldset disabled={busy} className="grid gap-3">
          <label className="grid gap-1 font-semibold">Destination URL
            <input className={inputClass} type="url" required placeholder="https://example.com/offer" value={destination}
              onChange={(event) => { setDestination(event.target.value); clear(); }} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {tags.map(({ key, label, placeholder, required }) => (
              <label className="grid gap-1" key={key}>{label}
                <input className={inputClass} required={required} placeholder={placeholder} value={values[key] ?? ''}
                  onChange={(event) => { setValues({ ...values, [key]: event.target.value }); clear(); }} />
              </label>
            ))}
          </div>
          <div><button className={actionClass}>{busy ? 'Generating QR code…' : 'Build link and QR code'}</button></div>
        </fieldset>
      </form>
      {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
      {result && (
        <div className="mt-5 grid items-start gap-4 border-t border-slate-200 pt-4 sm:grid-cols-[minmax(0,1fr)_160px]">
          <div className="min-w-0">
            <label className="grid gap-1 font-semibold">Campaign link
              <textarea className={inputClass + ' resize-y break-all text-sm font-normal'} readOnly rows={3}
                value={result.link} onFocus={(event) => event.target.select()} />
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-teal-900">
              <button type="button" className={secondaryAction} onClick={() => { void copy(); }}>Copy link</button>
              <a className={secondaryAction} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(result.link + '\n')} download="campaign-link.txt">Download link</a>
              <a className={secondaryAction} href={result.png} download="campaign-qr.png">Download QR PNG</a>
            </div>
            <div className="mt-2"><ReportCsv name="campaign-link" title="UTM link + QR code" summary="Your tagged campaign link and QR code are ready."
              spec={{ id: 'tool-campaign-tagging', kind: 'tool', hook: 'Need a trackable campaign link and QR code?',
                query: [values.utm_source, values.utm_medium, values.utm_campaign].filter(Boolean).join(' · '),
                resultLabel: 'TAGGED CAMPAIGN LINK', path: '#tool-campaign-tagging' }} rows={[
              ['Destination', destination], ...tags.map(({ key }) => [key, values[key]?.trim() ?? '']), ['Campaign link', result.link],
            ]} /></div>
            {copyStatus && <p role="status" className="mt-2 text-sm text-slate-600">{copyStatus}</p>}
          </div>
          <img className="w-40 rounded border border-slate-200" src={result.png} width={160} height={160} alt="QR code for the campaign link" />
        </div>
      )}
    </section>
  );
}
