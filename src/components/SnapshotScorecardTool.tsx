import PrintReport from '@/components/PrintReport';
import { useState, type FormEvent } from 'react';
import { buttonClass, FileField, inputClass } from './LeadMagnetTool';
import { downloadToolCsv, readToolCsv } from '@/lib/toolCsv';
import { priceAlertColumns, priceChanges, productOffers, seoColumns, seoScorecard, snapshotColumns } from '@/lib/pilotDataTools';

export default function SnapshotScorecardTool({ seo }: { seo: boolean }) {
  const [first, setFirst] = useState<File>();
  const [second, setSecond] = useState<File>();
  const [html, setHtml] = useState<File>();
  const [seller, setSeller] = useState('');
  const [source, setSource] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ header: string[]; rows: string[][]; summary: string; name: string }>();

  const run = async (event: FormEvent, extract = false) => {
    event.preventDefault();
    setBusy(true);
    setResult(undefined);
    setError('');
    try {
      if (extract && html) {
        const url = new URL(source.trim());
        if (!seller.trim() || !/^https?:$/.test(url.protocol) || url.username || url.password) throw new Error('Enter a seller and a public HTTP or HTTPS source URL.');
        const offers = productOffers(await html.text());
        if (!offers.length) throw new Error('No priced Product offers with a SKU and currency were found in this page’s structured data.');
        const keys = new Set(offers.map(({ sku, currency }) => JSON.stringify([sku, currency])));
        if (keys.size !== offers.length) throw new Error('Several prices or stock statuses share the same SKU and currency. Use a single-offer page or create a CSV with one row per SKU.');
        setResult({
          header: snapshotColumns,
          rows: offers.map((offer) => [seller.trim(), offer.sku, offer.price, offer.currency, offer.stock, url.href]),
          summary: offers.length + ' priced offers extracted.',
          name: 'product-snapshot.csv',
        });
      } else if (first && second) {
        const [previous, current] = await Promise.all([readToolCsv(first), readToolCsv(second)]);
        setResult({
          ...(seo ? seoScorecard(previous, current) : priceChanges(previous, current)),
          header: seo ? seoColumns : priceAlertColumns,
          name: seo ? 'seo-scorecard.csv' : 'price-stock-alerts.csv',
        });
      }
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not process the files.');
    } finally { setBusy(false); }
  };

  return (
    <article>
      <header className="ea-library-hero mb-4"><h1>{seo ? 'SEO Keyword Scorecard' : 'Price & Stock Snapshot Compare'}</h1>
      <p>Files stay in your browser. No signup required.</p></header>
      <div className={seo ? 'ea-tool-layout' : 'ea-tool-layout ea-tool-layout-pair'}>
      {!seo && <form className="ea-tool-panel" onSubmit={(event) => { void run(event, true); }}>
        <h3 className="ea-panel-title">Extract a snapshot from a saved product page</h3>
        <p className="text-sm text-slate-600">Upload a saved HTML page with Product structured data. It needs a SKU, price, and currency. Stock is marked unknown when unavailable.</p>
        <label className="grid gap-1">Saved HTML product page
          <input type="file" accept=".html,.htm,text/html" disabled={busy} onChange={(event) => setHtml(event.target.files?.[0])} />
        </label>
        <label className="grid gap-1">Seller
          <input className={inputClass} required value={seller} disabled={busy} onChange={(event) => setSeller(event.target.value)} />
        </label>
        <label className="grid gap-1">Product source URL
          <input className={inputClass} type="url" required value={source} disabled={busy} onChange={(event) => setSource(event.target.value)} />
        </label>
        <div><button className={buttonClass} disabled={!html || busy}>Extract product snapshot</button></div>
      </form>}
      <form className="ea-tool-panel" onSubmit={(event) => { void run(event); }}>
        <h3 className="ea-panel-title">{seo ? 'Compare two search performance exports' : 'Compare two product snapshots'}</h3>
        <p className="text-sm text-slate-600">{seo
          ? 'Use one row per query with clicks, impressions, and average position. The scorecard shows up to 30 current keywords ranked by impressions. Positive position improvement means a higher ranking.'
          : 'Use CSVs with seller, sku, price, currency, and stock columns. Stock values are in_stock, out_of_stock, or unknown. Only matched rows are compared.'}</p>
        <FileField label="Previous CSV" file={first} disabled={busy} onChange={setFirst} />
        <FileField label="Current CSV" file={second} disabled={busy} onChange={setSecond} />
        <div><button className={buttonClass} disabled={!first || !second || busy}>
          {seo ? 'Build SEO scorecard' : 'Compare price and stock'}
        </button></div>
      </form>
      </div>
      {busy && <p role="status">Reading files…</p>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {result && <section className="mt-4 rounded-lg border border-slate-200 bg-white p-5">
        <p role="status" className="mb-3 font-semibold">{result.summary}</p>
        <div className="ea-report-actions">
          <button className={buttonClass} onClick={() => downloadToolCsv(result.name, result.header, result.rows)}>Download CSV</button>
          <PrintReport title={seo ? 'SEO Keyword Scorecard' : 'Price & Stock Report'} header={result.header} rows={result.rows} summary={result.summary} />
        </div>
        {result.rows.length > 30 && <p className="mt-2 text-sm text-slate-600">Showing 30 rows. The CSV includes all results.</p>}
        {result.rows.length > 0 && <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm">
          <thead><tr>{result.header.map((name) => <th scope="col" className="border-b p-2" key={name}>{name.replace(/_/g, ' ')}</th>)}</tr></thead>
          <tbody>{result.rows.slice(0, 30).map((row, i) => <tr key={i}>
            {row.map((cell, j) => <td className="max-w-60 break-words border-b p-2" key={j}>{cell}</td>)}
          </tr>)}</tbody>
        </table></div>}
      </section>}
    </article>
  );
}
