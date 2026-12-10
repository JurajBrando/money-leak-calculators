import { findColumn } from './leadMagnetTools';
import type { Csv } from './datasets';

export const productFields = [
  { key: 'product', label: 'Product or SKU column', aliases: ['sku', 'variant_sku', 'lineitem_sku', 'product', 'product_name', 'title', 'lineitem_name', 'handle'] },
  { key: 'price', label: 'Net unit selling price column', aliases: ['net_unit_price', 'unit_price', 'variant_price', 'lineitem_price', 'price', 'selling_price'] },
  { key: 'cost', label: 'Unit product cost column (optional)', aliases: ['unit_cost', 'cost_per_item', 'variant_cost', 'cogs', 'cost'] },
  { key: 'quantity', label: 'Quantity column (optional)', aliases: ['quantity', 'qty', 'lineitem_quantity', 'units_sold'] },
] as const;

export type ProductColumns = Record<typeof productFields[number]['key'], number>;

export function detectProductColumns(csv: Csv): ProductColumns {
  const match = (key: typeof productFields[number]['key']) =>
    findColumn(csv, [...(productFields.find((field) => field.key === key)?.aliases ?? [])]);
  return { product: match('product'), price: match('price'), cost: match('cost'), quantity: match('quantity') };
}

function amount(value: string | undefined): number {
  const clean = value?.trim().replace(/^[$€£]\s*/, '').replace(/(?<=\d),(?=\d{3}(?:[.,]|$))/g, '') ?? '';
  return /^\d+(?:\.\d+)?$/.test(clean) ? Number(clean) : NaN;
}

export function productMargins(csv: Csv, columns: ProductColumns, costs: {
  defaultCost: string;
  fulfillment: number;
  feeRate: number;
  fixedFee: number;
}) {
  if (columns.product < 0 || columns.price < 0) throw new Error('Choose a product and a net unit selling price column.');
  const products = new Map<string, { units: number; sales: number; margin: number; invalid: number }>();
  let unnamed = 0;
  let invalid = 0;
  for (const row of csv.rows) {
    const product = row[columns.product]?.trim();
    if (!product) {
      unnamed++;
      continue;
    }
    const group = products.get(product) ?? { units: 0, sales: 0, margin: 0, invalid: 0 };
    products.set(product, group);
    const cost = amount(row[columns.cost]?.trim() ? row[columns.cost] : costs.defaultCost);
    const price = amount(row[columns.price]);
    const units = columns.quantity >= 0 ? amount(row[columns.quantity]) : 1;
    if (![cost, price, units].every(Number.isFinite) || units <= 0) {
      group.invalid++;
      invalid++;
      continue;
    }
    group.units += units;
    group.sales += units * price;
    group.margin += units * (price * (1 - costs.feeRate / 100) - cost - costs.fulfillment - costs.fixedFee);
  }
  const format = (value: number) => value.toFixed(2);
  let positive = 0;
  const rows = [...products].map(([product, group]) => {
    if (group.invalid) return [product, '', '', '', '', '', 'Check price, cost or quantity on ' + group.invalid + ' rows'];
    const contribution = group.margin / group.units;
    if (contribution > 0) positive++;
    return [product, String(group.units), format(group.sales / group.units), format(contribution),
      format(Math.max(0, contribution)), group.margin > 0 ? format(group.sales / group.margin) : '',
      contribution > 0 ? 'Positive contribution before ads' : 'No room for paid acquisition'];
  });
  rows.sort((a, b) => Number(b[4] || -1) - Number(a[4] || -1));
  const scenarios = [...products].filter(([, group]) => !group.invalid).map(([name, group]) => ({
    name, units: group.units, price: group.sales / group.units, contribution: group.margin / group.units,
  }));
  return { rows, positive, invalid, unnamed, scenarios };
}

export function discountScenario(price: number, contribution: number, feeRate: number, discount: number, units: number) {
  const salePrice = price * (1 - discount / 100);
  const saleContribution = contribution - (price - salePrice) * (1 - feeRate / 100);
  const baseContribution = contribution * units;
  if (contribution <= 0.000000001 || saleContribution <= 0.000000001) {
    return { salePrice, saleContribution, baseContribution, saleUnits: null, lift: null };
  }
  const exactUnits = baseContribution / saleContribution;
  const nearest = Math.round(exactUnits);
  const saleUnits = Number.isSafeInteger(nearest)
    ? Math.abs(exactUnits - nearest) <= Number.EPSILON * Math.max(1, exactUnits) * 4 ? nearest : Math.ceil(exactUnits)
    : null;
  return { salePrice, saleContribution, baseContribution, saleUnits, lift: (contribution / saleContribution - 1) * 100 };
}
