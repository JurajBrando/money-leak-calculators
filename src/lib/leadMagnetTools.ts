import { parse as parseDomain } from 'tldts';
import type { Csv } from './datasets';
import { searchDomains } from './dnsniffer';

export function hostname(value: string): string {
  try {
    const input = value.trim();
    const url = new URL(input.includes('://') ? input : 'https://' + input);
    const host = url.hostname.replace(/\.$/, '').toLowerCase();
    return /^https?:$/.test(url.protocol) && !url.username && !url.password && parseDomain(host).domain
      ? host
      : '';
  } catch {
    return '';
  }
}

export const domainColumns = ['candidate_domain', 'lookalike_domain', 'domain', 'host', 'hostname', 'website', 'url', 'shop_url', 'name'];

export function findColumn(csv: Csv, names: string[]): number {
  const keys = csv.header.map((name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
  return names.map((name) => keys.indexOf(name)).find((index) => index >= 0) ?? -1;
}

export function domainRows(csv: Csv): Map<string, string[][]> {
  const column = findColumn(csv, domainColumns);
  if (column < 0) throw new Error('Use a CSV with a domain or URL column.');
  const result = new Map<string, string[][]>();
  for (const row of csv.rows) {
    const domain = hostname(row[column] ?? '').replace(/^www\./, '');
    if (!domain) continue;
    const entries = result.get(domain);
    if (entries) entries.push(row);
    else result.set(domain, [row]);
  }
  return result;
}

export async function lookalikeReport(input: string, exclusions: string, progress: (count: number) => void, signal: AbortSignal) {
  const official = parseDomain(hostname(input), { allowPrivateDomains: true });
  const brand = official.domainWithoutSuffix;
  if (!official.domain || !brand || brand.length < 3) throw new Error('Enter a website with a brand name of at least three characters.');

  const ignored = [official.domain, ...exclusions.split(/[\s,]+/).filter(Boolean).map((value) => hostname(value).replace(/^www\./, ''))];
  if (ignored.includes('')) throw new Error('Check the domains in the exclusion list.');
  const match = new Map<string, { reason: string; rank: number; date: string; dateSource: string }>();
  const cursors = new Set<string>();
  let cursor: string | null = null;
  let scanned = 0;
  let expected = 0;
  do {
    signal.throwIfAborted();
    const page = await searchDomains({ query: brand, limit: 100, cursor });
    signal.throwIfAborted();
    if (!scanned) expected = page.total;
    scanned += page.rows.length;
    for (const row of page.rows) {
      const domain = hostname(row.name);
      const label = parseDomain(domain, { allowPrivateDomains: true }).domainWithoutSuffix;
      if (!domain || !label?.includes(brand) || ignored.some((own) => domain === own || domain.endsWith('.' + own))) continue;
      const affix = label.replace(brand, '').replace(/^-|-$/g, '');
      const shopTerm = /^(shop|store|outlet|sale|clearance|official|discount|online|deals)$/.test(affix);
      const reason = label === brand ? 'Same brand, different suffix'
        : shopTerm ? 'Brand with a retail or official term'
        : 'Brand appears within domain name';
      const dates = [
        { date: row.first_seen, source: 'Index first seen' },
        { date: row.cert_valid_from, source: 'Certificate valid from' },
        { date: row.in_zone_file_at, source: 'Zone observation' },
        { date: row.cert_last_seen, source: 'Certificate last seen' },
      ].filter((entry): entry is { date: string; source: string } => !!entry.date && Number.isFinite(Date.parse(entry.date)));
      const observation = dates.find((entry) => entry.source === 'Index first seen')
        ?? dates.sort((a, b) => Date.parse(a.date) - Date.parse(b.date))[0];
      match.set(domain, { reason, rank: label === brand ? 0 : shopTerm ? 1 : 2, date: observation?.date ?? '', dateSource: observation?.source ?? '' });
    }
    progress(scanned);
    cursor = page.cursor;
    if (cursor && cursors.has(cursor)) throw new Error('The public domain index repeated a page. Try again.');
    if (cursor) cursors.add(cursor);
  } while (cursor);
  if (scanned < expected) throw new Error('The public domain index returned an incomplete scan. Try again.');
  return [...match].sort(([a, x], [b, y]) => x.rank - y.rank || y.date.localeCompare(x.date) || a.localeCompare(b))
    .map(([domain, info]) => [domain, info.reason, info.date, info.dateSource, official.domain ?? '', 'DNSniffer']);
}

const required = ['utm_source', 'utm_medium', 'utm_campaign'];
const tracked = [...required, 'utm_id', 'utm_term', 'utm_content'];

const campaignUrlColumn = (csv: Csv) => findColumn(csv, ['url', 'campaign_url', 'destination_url', 'landing_page_url', 'landing_page', 'final_url', 'link', 'website']);

export function auditCampaigns(csv: Csv): string[][] {
  const column = campaignUrlColumn(csv);
  if (column < 0) throw new Error('Use a CSV with a URL column, such as final_url or campaign_url.');
  const variations = new Map<string, Set<string>>();
  const signatures = new Map<string, number>();
  const entries = csv.rows.map((row, index) => {
    const value = (row[column] ?? '').trim();
    const issues: string[] = [];
    const tags = new Map<string, string[]>();
    let signature = '';
    try {
      const url = new URL(value);
      if (!/^https?:$/.test(url.protocol)) throw new Error();
      for (const [key, val] of url.searchParams) {
        const name = key.toLowerCase();
        if (!tracked.includes(name)) continue;
        if (key !== name) issues.push('Use lowercase parameter name: ' + key);
        const values = tags.get(name) ?? [];
        values.push(val);
        tags.set(name, values);
        const normalized = name + '=' + val.trim().toLowerCase().replace(/[\s_-]+/g, '-');
        const spellings = variations.get(normalized) ?? new Set<string>();
        spellings.add(val);
        variations.set(normalized, spellings);
      }
      for (const key of required) {
        if (!tags.get(key)?.some((val) => val.trim())) issues.push('Missing ' + key);
      }
      for (const [key, values] of tags) {
        if (values.length > 1) issues.push('Repeated ' + key);
        if (values.some((val) => !val.trim())) issues.push('Empty ' + key);
        if (values.some((val) => val !== val.trim())) issues.push('Extra whitespace in ' + key);
      }
      if (required.every((key) => tags.get(key)?.[0]?.trim())) {
        signature = JSON.stringify([url.origin, url.pathname, tracked.map((key) => tags.get(key)?.[0]?.trim() ?? '')]);
        signatures.set(signature, (signatures.get(signature) ?? 0) + 1);
      }
    } catch {
      issues.push(value ? 'Invalid HTTP or HTTPS URL' : 'Missing URL');
    }
    return { value, issues, tags, signature, index };
  });
  return entries.flatMap(({ value, issues, tags, signature, index }) => {
    for (const [key, values] of tags) {
      if (values.some((val) => (variations.get(key + '=' + val.trim().toLowerCase().replace(/[\s_-]+/g, '-'))?.size ?? 0) > 1)) {
        issues.push('Inconsistent spelling or case in ' + key);
      }
    }
    if ((signatures.get(signature) ?? 0) > 1) issues.push('Duplicate tags for the same landing page');
    return issues.length ? [[String(index + 1), value, [...new Set(issues)].join('; '), ...tracked.map((key) => tags.get(key)?.join(' | ') ?? '')]] : [];
  });
}

export interface CampaignNaming {
  style: string;
  source: string;
  medium: string;
  campaign: string;
}

export function repairCampaigns(csv: Csv, naming: CampaignNaming): string[][] {
  const column = campaignUrlColumn(csv);
  if (column < 0) throw new Error('Use a CSV with a URL column, such as final_url or campaign_url.');
  const problems = new Map(auditCampaigns(csv).map(([row, , issues]) => [row, issues]));
  const defaults = [naming.source, naming.medium, naming.campaign];
  const format = (value: string) => {
    const clean = value.trim();
    if (naming.style === 'preserve') return clean;
    const lower = clean.toLowerCase();
    if (naming.style === 'lowercase') return lower;
    return lower.replace(/[\s_-]+/g, naming.style === 'underscore' ? '_' : '-');
  };
  return csv.rows.map((row, index) => {
    const original = row[column] ?? '';
    const number = String(index + 1);
    const notes = problems.get(number);
    try {
      const url = new URL(original.trim());
      if (!/^https?:$/.test(url.protocol)) throw new Error();
      const before = url.search;
      const params = new URLSearchParams(before);
      const review: string[] = [];
      tracked.forEach((tag) => {
        const keys = [...new Set([...params.keys()].filter((key) => key.toLowerCase() === tag))];
        const values = [...new Set(keys.flatMap((key) => params.getAll(key)).map(format).filter(Boolean))];
        if (values.length > 1) {
          review.push('Choose a value for ' + tag);
          return;
        }
        const requiredIndex = required.indexOf(tag);
        const value = values[0] ?? format(defaults[requiredIndex] ?? '');
        if (!value && requiredIndex >= 0) review.push('Supply ' + tag);
        if (keys.length === 1 && keys[0] === tag && params.getAll(tag).length === 1 && params.get(tag) === value) return;
        keys.forEach((key) => params.delete(key));
        if (value) params.append(tag, value);
      });
      const changed = params.toString() !== new URLSearchParams(before).toString();
      if (changed) {
        // Keep the original URL's non-UTM query bytes and encoding intact.
        const rawQuery = before.slice(1).split('&').filter(Boolean);
        const changedKeys = new Set([...new Set([...new URLSearchParams(before).keys(), ...params.keys()])].filter((key) =>
          JSON.stringify(new URLSearchParams(before).getAll(key)) !== JSON.stringify(params.getAll(key))));
        const kept = rawQuery.filter((part) => {
          const key = new URLSearchParams(part).keys().next().value;
          return !key || !changedKeys.has(key);
        });
        const replacements = new URLSearchParams([...params].filter(([key]) => changedKeys.has(key)));
        url.search = [...kept, replacements.toString()].filter(Boolean).join('&');
      }
      const corrected = changed ? url.href : original;
      if (notes?.includes('Duplicate tags for the same landing page')) review.push('Review duplicate campaign URLs');
      const status = review.length || (!changed && notes) ? 'Review' : changed ? 'Suggested fix' : 'OK';
      return [number, original, corrected, status, [notes, ...review].filter(Boolean).join('; ')];
    } catch {
      return [number, original, '', 'Review', notes ?? 'Invalid URL'];
    }
  });
}

export function matchUploadedLookalikes(input: string, exclusions: string, csv: Csv, source: string): string[][] {
  const official = parseDomain(hostname(input), { allowPrivateDomains: true });
  const brand = official.domainWithoutSuffix ?? '';
  const ignored = [official.domain, ...exclusions.split(/[\s,]+/).filter(Boolean).map(hostname)]
    .filter((name): name is string => !!name).map((name) => name.replace(/^www\./, ''));
  const date = findColumn(csv, ['first_seen', 'observation_date', 'date']);
  const rows: string[][] = [];
  for (const [domain, entries] of domainRows(csv)) {
    if (ignored.some((name) => domain === name || domain.endsWith('.' + name))) continue;
    const label = parseDomain(domain, { allowPrivateDomains: true }).domainWithoutSuffix ?? '';
    if (!label || !brand) continue;
    let reason = '';
    if (label === brand) reason = 'Same brand, different suffix';
    else if (label.includes(brand)) reason = 'Brand appears within domain name';
    else if (brand.length >= 4) {
      const firstDifference = [...label].findIndex((character, i) => character !== brand[i]);
      const at = firstDifference < 0 ? Math.min(label.length, brand.length) : firstDifference;
      if (label.length === brand.length && at < label.length) {
        if (label[at] === brand[at + 1] && label[at + 1] === brand[at] && label.slice(at + 2) === brand.slice(at + 2)) reason = 'Adjacent characters swapped';
        else if (label.slice(at + 1) === brand.slice(at + 1)) reason = 'One character replaced';
      } else if (brand.length === label.length + 1 && brand.slice(at + 1) === label.slice(at)) reason = 'One character omitted';
      else if (label.length === brand.length + 1 && label.slice(at + 1) === brand.slice(at)) reason = 'One character added';
    }
    if (reason) rows.push([domain, reason, entries[0][date] ?? '', entries[0][date] ? 'Uploaded observation' : '', official.domain ?? '', source]);
  }
  return rows;
}
