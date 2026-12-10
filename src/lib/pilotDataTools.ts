import type { Csv } from './datasets';
import { findColumn } from './leadMagnetTools';

const priceColumns = ['seller', 'sku', 'price', 'currency', 'stock', 'source_url'];
export const priceAlertColumns = [...priceColumns, 'previous_price', 'change'];
export const seoColumns = ['keyword', 'clicks', 'impressions', 'ctr_pct', 'average_position', 'click_change', 'impression_change', 'ctr_change_pp', 'position_improvement'];

function columns(csv: Csv, names: string[][]) {
  return names.map((aliases) => {
    const index = findColumn(csv, aliases);
    if (index < 0) throw new Error('Missing CSV column: ' + aliases.join(' or '));
    return index;
  });
}

function numberCell(value: string) {
  const clean = value.trim().replace(/,(?=\d{3}(?:[.,]|$))/g, '');
  return /^\d+(?:\.\d+)?$/.test(clean) ? Number(clean) : NaN;
}

function priceIndex(csv: Csv) {
  const required = columns(csv, priceColumns.slice(0, 5).map((name) => [name]));
  const source = findColumn(csv, ['source_url', 'url']);
  const index = new Map<string, { cells: string[]; price: number }>();
  csv.rows.forEach((row, i) => {
    const [seller, sku, price, currency, stock] = required.map((column) => row[column]?.trim() ?? '');
    const amount = numberCell(price);
    const availability = stock.toLowerCase().replace(/[- ]/g, '_');
    if (!seller || !sku || !/^[a-z]{3}$/i.test(currency) || !Number.isFinite(amount) ||
        !['in_stock', 'out_of_stock', 'unknown'].includes(availability)) {
      throw new Error('Check seller, SKU, price, currency and stock on data row ' + (i + 1) + '.');
    }
    const key = JSON.stringify([seller.toLowerCase(), sku, currency.toUpperCase()]);
    if (index.has(key)) throw new Error('Duplicate seller, SKU and currency on data row ' + (i + 1) + '.');
    index.set(key, { cells: [seller, sku, price, currency.toUpperCase(), availability, row[source]?.trim() ?? ''], price: amount });
  });
  return index;
}

export function priceChanges(older: Csv, newer: Csv) {
  const before = priceIndex(older);
  const rows: string[][] = [];
  let compared = 0;
  let drops = 0;
  let sellouts = 0;
  for (const [key, next] of priceIndex(newer)) {
    const prior = before.get(key);
    if (!prior) continue;
    compared++;
    const dropped = next.price < prior.price;
    const soldOut = prior.cells[4] === 'in_stock' && next.cells[4] === 'out_of_stock';
    if (dropped) drops++;
    if (soldOut) sellouts++;
    if (dropped || soldOut) rows.push([...next.cells, prior.cells[2], [dropped && 'Price dropped', soldOut && 'Sold out'].filter(Boolean).join(' · ')]);
  }
  return { rows, summary: drops + ' price drops · ' + sellouts + ' sellouts · ' + compared + ' matched products' };
}

interface ProductOffer { sku: string; price: string; currency: string; stock: string }
export function productOffers(html: string): ProductOffer[] {
  const template = document.createElement('template');
  template.innerHTML = html;
  const offers: ProductOffer[] = [];
  const visit = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;
    const item = value as Record<string, unknown>;
    visit(item['@graph']);
    const types = [item['@type']].flat();
    const isType = (name: string) => types.some((type) => typeof type === 'string' && type.split('/').pop() === name);
    if (isType('ProductGroup') || isType('Product')) visit(item.hasVariant);
    if (!isType('Product')) return;
    for (const offer of [item.offers].flat()) {
      if (!offer || typeof offer !== 'object') continue;
      const record = offer as Record<string, unknown>;
      const sku = typeof record.sku === 'string' ? record.sku : item.sku;
      const price = typeof record.price === 'number' || typeof record.price === 'string' ? String(record.price) : '';
      const currency = typeof record.priceCurrency === 'string' ? record.priceCurrency.trim().toUpperCase() : '';
      if (typeof sku !== 'string' || !sku.trim() || !Number.isFinite(numberCell(price)) || !/^[A-Z]{3}$/.test(currency)) continue;
      const status = String(record.availability ?? '').split('/').pop();
      offers.push({ sku: sku.trim(), price: price.trim(), currency, stock: status === 'InStock' ? 'in_stock' : status === 'OutOfStock' ? 'out_of_stock' : 'unknown' });
    }
  };
  for (const script of template.content.querySelectorAll('script[type="application/ld+json"]')) {
    try { visit(JSON.parse(script.textContent ?? '')); } catch { /* Continue with other structured data blocks. */ }
  }
  return [...new Map(offers.map((offer) => [JSON.stringify(offer), offer])).values()];
}

function keywordIndex(csv: Csv) {
  const required = columns(csv, [['keyword', 'query', 'top_queries'], ['clicks'], ['impressions'], ['position', 'average_position']]);
  const index = new Map<string, { keyword: string; clicks: number; impressions: number; position: number }>();
  csv.rows.forEach((row, i) => {
    const [keyword, rawClicks, rawImpressions, rawPosition] = required.map((column) => row[column]?.trim() ?? '');
    const [clicks, impressions, position] = [rawClicks, rawImpressions, rawPosition].map(numberCell);
    if (!keyword || !Number.isSafeInteger(clicks) || !Number.isSafeInteger(impressions) || !Number.isFinite(position)) {
      throw new Error('Check keyword, clicks, impressions and position on data row ' + (i + 1) + '.');
    }
    const key = keyword.toLowerCase();
    if (index.has(key)) throw new Error('Duplicate keyword on data row ' + (i + 1) + '. Use one row per keyword.');
    index.set(key, { keyword, clicks, impressions, position });
  });
  return index;
}

export function seoScorecard(previous: Csv, current: Csv) {
  const prior = keywordIndex(previous);
  const now = [...keywordIndex(current).entries()].sort(([, a], [, b]) => b.impressions - a.impressions);
  const rows = now.slice(0, 30).map(([key, row]) => {
    const old = prior.get(key);
    const ctr = row.impressions ? 100 * row.clicks / row.impressions : null;
    const oldCtr = old?.impressions ? 100 * old.clicks / old.impressions : null;
    return [
      row.keyword, String(row.clicks), String(row.impressions), ctr?.toFixed(2) ?? '', String(row.position),
      old ? String(row.clicks - old.clicks) : '', old ? String(row.impressions - old.impressions) : '',
      ctr !== null && oldCtr !== null ? (ctr - oldCtr).toFixed(2) : '',
      old ? (old.position - row.position).toFixed(2) : '',
    ];
  });
  return { rows, summary: 'Top ' + rows.length + ' of ' + now.length + ' current keywords by impressions' };
}

export const snapshotColumns = priceColumns;
