import ReportCsv from '@/components/ReportCsv';
import ReportPromo from '@/components/ReportPromo';
import { trackTool } from '@/lib/toolAnalytics';
import { useState, type FormEvent } from 'react';
import { FileField, buttonClass, inputClass } from './LeadMagnetTool';
import { readToolCsv } from '@/lib/toolCsv';
import type { Csv } from '@/lib/datasets';
import { detectProductColumns, discountScenario, productFields, productMargins, type ProductColumns } from '@/lib/ownerEconomics';
import type { ToolDef } from '@/lib/tools';
import { softwarePath } from '@/lib/buyer';

function NumberField({ label, value, set, max, step = '0.01', required = true }: {
  label: string;
  value: string;
  set: (value: string) => void;
  max?: number;
  step?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1">
      {label}
      <input className={inputClass} type="number" min="0" max={max} step={step} required={required}
        value={value} onChange={(event) => set(event.target.value)} />
    </label>
  );
}

function OwnerReport({ title, message, context, header, rows, children, name, spec }: {
  title: string;
  message: string;
  context: string;
  header: string[];
  rows: string[][];
  children: React.ReactNode;
  name: string;
  spec?: import('@/lib/promoTemplates').PromoStoryInput;
}) {
  return (
    <section className="mt-5 rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-1 break-words text-sm text-slate-600">{context}</p>
      <p role="status" className="my-3 font-semibold">{message}</p>
      <div className="mb-4 flex flex-wrap gap-2 print:hidden">
        <ReportCsv name={name.replace(/\.csv$/, '')} title={title} header={header} rows={rows} summary={message} context={context} spec={spec} />
      </div>
      {rows.length > 25 && <p className="text-sm text-slate-600">Showing 25 rows. The CSV includes all results.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr>{header.map((name) => <th className="border-b p-2" scope="col" key={name}>{name}</th>)}</tr></thead>
          <tbody>{rows.slice(0, 25).map((row, i) => <tr key={i}>
            {row.map((cell, j) => <td className="break-all border-b p-2" key={j}>{cell}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <div className="mt-4 text-sm">{children}</div>
    </section>
  );
}

function ProductTool() {
  const [file, setFile] = useState<File>();
  const [csv, setCsv] = useState<Csv>();
  const [columns, setColumns] = useState<ProductColumns>();
  const [busy, setBusy] = useState(false);
  const [defaultCost, setDefaultCost] = useState('');
  const [fulfillment, setFulfillment] = useState('0');
  const [feeRate, setFeeRate] = useState('0');
  const [fixedFee, setFixedFee] = useState('0');
  const [result, setResult] = useState<ReturnType<typeof productMargins>>();
  const [error, setError] = useState('');

  const load = async (input?: File) => {
    setFile(input);
    setCsv(undefined);
    setResult(undefined);
    setError('');
    if (!input) return;
    setBusy(true);
    try {
      const parsed = await readToolCsv(input);
      setCsv(parsed);
      setColumns(detectProductColumns(parsed));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not read the file.');
    } finally { setBusy(false); }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!csv || !columns) return;
    setError('');
    try {
      setResult(productMargins(csv, columns, { defaultCost, fulfillment: +fulfillment, feeRate: +feeRate, fixedFee: +fixedFee }));
      trackTool('tool_completed');
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not calculate margins.');
    }
  };

  return (
    <>
      <form className="grid max-w-3xl gap-3 rounded-lg border border-slate-200 bg-white p-5" onSubmit={submit}
        onChange={() => { setResult(undefined); setError(''); }}>
        <FileField label="Product or order line CSV" file={file} disabled={busy} onChange={(input) => { void load(input); }} />
        {busy && <p role="status">Reading CSV in your browser…</p>}
        {csv && columns && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {productFields.map(({ key, label }) => (
                <label key={key} className="grid gap-1">
                  {label}
                  <select className={inputClass} value={columns[key]} onChange={(event) => setColumns({ ...columns, [key]: +event.target.value })}>
                    <option value="-1">Choose a column</option>
                    {csv.header.map((name, index) => <option key={index} value={index}>{name}</option>)}
                  </select>
                </label>
              ))}
              <NumberField label="Default product cost per unit" value={defaultCost} set={setDefaultCost} required={false} />
              <NumberField label="Fulfillment cost per unit" value={fulfillment} set={setFulfillment} />
              <NumberField label="Variable fee (%)" value={feeRate} set={setFeeRate} max={100} />
              <NumberField label="Fixed fee allocated per unit" value={fixedFee} set={setFixedFee} />
            </div>
            <p className="text-sm text-slate-600">Use one currency throughout. Map the unit price after discounts and before tax. For multi-item orders, allocate shipping and fixed fees per unit. The model assumes one advertised unit per acquisition.</p>
            <button className={buttonClass}>Calculate advertising limits</button>
          </>
        )}
      </form>
      {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
      {result && <OwnerReport title="Product advertising limits" name="product-advertising-limits.csv"
        message={result.positive + ' of ' + result.rows.length + ' products have positive contribution before ads.'
          + (result.invalid || result.unnamed ? ' ' + (result.invalid + result.unnamed) + ' rows need input corrections.' : '')}
        context={(file?.name ?? '') + ' · Variable fee ' + feeRate + '% · Fulfillment ' + fulfillment + ' per unit · Fixed fee ' + fixedFee + ' per unit'
          + (defaultCost ? ' · Default unit cost ' + defaultCost : '')}
        header={['Product', 'Units', 'Net price per unit', 'Contribution per unit', 'Maximum acquisition cost', 'Break-even ROAS', 'Status']}
        rows={result.rows}>
        <h4 className="font-semibold">Next steps</h4>
        <p>Correct missing inputs, compare current acquisition costs to the ceiling, and set a lower target to leave room for profit.</p>
      </OwnerReport>}
      <DiscountCalculator key={result ? 'with-products' : 'manual'} products={result?.scenarios ?? []} importedFeeRate={+feeRate} />
    </>
  );
}

function DiscountCalculator({ products, importedFeeRate }: {
  products: ReturnType<typeof productMargins>['scenarios'];
  importedFeeRate: number;
}) {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [fees, setFees] = useState('0');
  const [discount, setDiscount] = useState('');
  const [units, setUnits] = useState('');
  const [result, setResult] = useState<ReturnType<typeof discountScenario>>();
  const product = products.find(({ name }) => name === productName);
  const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
  const decimal = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const fee = product ? importedFeeRate : +fees;
    const basePrice = product?.price ?? +price;
    const contribution = product?.contribution ?? basePrice * (1 - fee / 100) - +cost;
    setResult(discountScenario(basePrice, contribution, fee, +discount, +units));
    trackTool('tool_completed', 'discount-calculator');
  };

  return (
    <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5" aria-labelledby="discount-calculator">
      <h3 id="discount-calculator" className="text-xl font-bold">How many more units do you need to sell after a discount?</h3>
      <p className="mt-2 text-sm text-slate-600">Estimate the sales volume needed to keep the same total contribution. Fixed overhead stays the same in this scenario.</p>
      <form className="mt-4 grid max-w-3xl gap-3" onSubmit={submit} onChange={() => setResult(undefined)}>
        {products.length > 0 && (
          <label className="grid gap-1">
            Product for this scenario
            <select className={inputClass} value={productName} onChange={(event) => {
              const selected = products.find(({ name }) => name === event.target.value);
              setProductName(event.target.value);
              setUnits(selected && Number.isSafeInteger(selected.units) ? String(selected.units) : '');
            }}>
              <option value="">Enter prices and costs manually</option>
              {products.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </label>
        )}
        {product && <p className="text-sm text-slate-600">Using {decimal.format(product.price)} net selling price and {decimal.format(product.contribution)} contribution per unit from the report. The discount applies uniformly to the same sales mix.</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          {!product && <>
            <NumberField label="Current net selling price per unit" value={price} set={setPrice} />
            <NumberField label="Variable costs per unit, excluding percentage fees" value={cost} set={setCost} />
            <NumberField label="Percentage fee on sales (%)" value={fees} set={setFees} max={100} />
          </>}
          <NumberField label="Planned discount (%)" value={discount} set={setDiscount} max={100} />
          <label className="grid gap-1">Current units sold
            <input className={inputClass} type="number" min="1" step="1" max={Number.MAX_SAFE_INTEGER} required value={units}
              onChange={(event) => setUnits(event.target.value)} />
          </label>
        </div>
        <div><button className={buttonClass}>Calculate discount impact</button></div>
      </form>
      {result && <div className="mt-4 rounded-md bg-teal-50 p-4 text-slate-900">
        <p role="status" className="font-semibold">{result.saleUnits !== null
          ? 'Sell at least ' + number.format(result.saleUnits) + ' units total (' + number.format(result.saleUnits - +units) + ' more units).'
          : result.lift !== null
            ? 'The required sales volume is too large to display precisely.'
            : result.baseContribution <= 0.000000001
              ? 'Current sales do not generate positive contribution. Review pricing and costs before discounting.'
              : 'No sales volume can preserve your current contribution at this discount.'}</p>
        <p className="mt-1 text-sm">Discounted price {decimal.format(result.salePrice)} · Contribution per discounted unit {decimal.format(result.saleContribution)} · Current total contribution {decimal.format(result.baseContribution)}</p>
        {result.lift !== null && <p className="mt-1 text-sm">Required volume lift before rounding to whole units is {number.format(result.lift)}%.</p>}
        <div className="mt-3"><ReportCsv name="discount-volume" promo={[
          discount + '% off. ' + (result.saleUnits === null ? 'Can higher volume cover it?' : (result.saleUnits - +units) + ' extra units to keep your contribution.'),
          result.saleUnits === null ? 'Each discounted sale leaves too little to cover the target.' : units + ' units at full price becomes ' + result.saleUnits + ' at the sale price.',
        ]} label="Download discount CSV" rows={[
          ['Product', product?.name ?? 'Manual entry'], ['Current price', String(product?.price ?? +price)],
          ['Current units', units], ['Discount (%)', discount], ['Percentage fee', String(product ? importedFeeRate : +fees)],
          ['Discounted price', result.salePrice.toFixed(2)], ['Contribution per discounted unit', result.saleContribution.toFixed(2)],
          ['Current total contribution', result.baseContribution.toFixed(2)], ['Total units needed', result.saleUnits?.toString() ?? 'Unavailable'],
          ['Extra units needed', result.saleUnits === null ? 'Unavailable' : String(result.saleUnits - +units)],
          ['Volume lift (%)', result.lift?.toFixed(2) ?? 'Unavailable'],
        ]} /></div>
      </div>}
    </section>
  );
}

function MissedLeadTool() {
  const [clinic, setClinic] = useState(false);
  const [inputs, setInputs] = useState({
    inquiries: '', missed: '', booking: '', value: '', margin: '', cost: '', recovery: '50',
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const unit = clinic ? 'appointment' : 'job';
  const fields: { key: keyof typeof inputs; label: string; count?: boolean; percent?: boolean }[] = [
    { key: 'inquiries', label: 'Monthly inquiries', count: true },
    { key: 'missed', label: 'Monthly missed calls or inquiries', count: true },
    { key: 'recovery', label: 'Share you expect to reach after follow-up (%)', percent: true },
    { key: 'booking', label: 'Booking rate for inquiries you reach (%)', percent: true },
    { key: 'value', label: 'Average ' + unit + ' value' },
    { key: 'margin', label: 'Contribution margin after direct costs (%)', percent: true },
    { key: 'cost', label: 'Monthly cost of better follow-up' },
  ];
  const bookings = +inputs.missed * +inputs.recovery / 100 * +inputs.booking / 100;
  const perBooking = +inputs.value * +inputs.margin / 100;
  const breakEven = +inputs.cost === 0 ? 0 : perBooking > 0 ? Math.ceil(+inputs.cost / perBooking) : null;
  const contribution = bookings * perBooking;
  const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (+inputs.missed > +inputs.inquiries) {
      setError('Missed inquiries must be within your total monthly inquiries.');
      return;
    }
    setShow(true);
    trackTool('tool_completed');
  };
  return (
    <>
      <form className="grid max-w-3xl gap-3 rounded-lg border border-slate-200 bg-white p-5" onSubmit={submit}
        onChange={() => { setShow(false); setError(''); }}>
        <label className="grid gap-1">Business type
          <select className={inputClass} value={clinic ? 'clinic' : 'service'} onChange={(event) => setClinic(event.target.value === 'clinic')}>
            <option value="service">Home services</option>
            <option value="clinic">Clinic or aesthetics practice</option>
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(({ key, label, count, percent }) => (
            <NumberField key={key} label={label} value={inputs[key]} set={(value) => setInputs({ ...inputs, [key]: value })}
              step={count ? '1' : '0.01'} max={percent ? 100 : undefined} />
          ))}
        </div>
        <p className="text-sm text-slate-600">Use the same currency for value and cost. Count unique missed inquiries.</p>
        <button className={buttonClass}>Calculate break-even bookings</button>
      </form>
      {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
      {show && <OwnerReport title="Missed lead estimate" name="missed-lead-estimate.csv"
        spec={{ kind: 'tool', id: 'tool-missed-lead-calculator', path: '/#tool-missed-lead-calculator', inputLabels: fields.map(({ label }) => label) }}
        message={breakEven === null ? 'A positive contribution per ' + unit + ' is needed to cover the cost.'
          : 'You need ' + breakEven + ' extra ' + unit + (breakEven === 1 ? '' : 's') + ' per month to cover follow-up costs.'}
        context={(clinic ? 'Clinic' : 'Home services') + ' · Monthly estimate'}
        header={['Metric', 'Value']}
        rows={[...fields.map(({ key, label }) => [label, inputs[key]]),
          ['Extra bookings needed to break even', breakEven?.toString() ?? 'No break-even at this margin'],
          ['Expected extra bookings', number.format(bookings)],
          ['Expected additional monthly revenue', number.format(bookings * +inputs.value)],
          ['Expected monthly contribution after follow-up cost', number.format(contribution - +inputs.cost)],
        ]}>
        <h4 className="font-semibold">Next steps</h4>
        <p>Compare the break-even target with your expected extra bookings. Track callbacks and bookings for a month to replace estimates with actual rates.</p>
        <a className="mt-2 inline-block text-teal-900 underline print:hidden" href={softwarePath(clinic ? 'dermis' : 'quoteiq')}>
          {clinic ? 'Explore Dermis for clinic follow-up' : 'Explore QuoteIQ for job follow-up'}
        </a>
        <p className="mt-1 text-xs text-slate-600">
          Referral link. Efficient Ads may earn a commission at no extra cost to you.
        </p>
      </OwnerReport>}
    </>
  );
}

export default function OwnerEconomicsTool({ tool }: { tool: ToolDef }) {
  return (
    <article className="mt-6">
      <header className="mb-5">
        <h2 className="text-2xl font-bold text-slate-950">{tool.title}</h2>
        <p className="mt-2 text-slate-600">{tool.intro}</p>
      </header>
      {tool.id === 'tool-missed-lead-calculator' && (
        <div className="mb-5">
          <ReportPromo
            defaultLengthMs={10000}
            spec={{
              id: tool.id,
              kind: 'tool',
              hook: 'How many recovered bookings cover follow-up cost?',
              description:
                'Enter your inquiry volume, recovery rate and follow-up cost to find your break-even booking target.',
              path: 'https://efficientads.eu/#tool-missed-lead-calculator',
            }}
            title="Missed Lead Follow-Up Calculator"
            finding="See the bookings needed to cover follow-up cost."
            detail="Use your own monthly inquiries, reach rate, booking rate, job value and contribution margin."
            download="Calculate your break-even target and download the CSV. Free."
          />
        </div>
      )}
      {tool.id === 'tool-product-ad-limits' ? <ProductTool /> : <MissedLeadTool />}
    </article>
  );
}
