/**
 * Technology search over the public Money-Leaks table.
 *
 * The page reads places_tech.parquet directly with HTTP range requests, one row
 * group at a time. It does not use the Hugging Face search service: that
 * service indexes the whole repository as one table, so uploading any file with
 * different columns made every search answer 501.
 */
import { loadReader, remoteBuffer, type AsyncBuffer, type ParquetMetadata } from './overtureleads';

const TABLE = 'https://huggingface.co/datasets/Jurajbrando/Money-Leaks/resolve/main/places_tech.parquet';

export const PAGE_SIZE = 100;
/** Keep the browser responsive; the CSV export has no row cap. */
export const MAX_ROWS = 2000;
/** A rare term pauses after this many row groups instead of reading the whole file. */
const GROUPS_PER_SEARCH = 8;

export const TECH_SUGGESTIONS = [
  'Shopify',
  'WooCommerce',
  'WordPress',
  'HubSpot',
  'Klaviyo',
  'Google Analytics',
];

export interface TechRow {
  host: string;
  name: string;
  basicCategory: string;
  category: string;
  locality: string;
  region: string;
  country: string;
  emails: string[];
  phones: string[];
  technologies: string;
  popularityRank: number | null;
  confidence: number | null;
  matchedSites: number | null;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const number = (value: unknown): number | null =>
  typeof value === 'bigint' ? Number(value) : typeof value === 'number' && Number.isFinite(value) ? value : null;

/** The API normally sends arrays; this also accepts a stringified list. */
export function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  if (typeof value !== 'string') return [];
  const raw = value.trim();
  if (!raw || raw === '[]') return [];
  if (raw.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(raw.replace(/'/g, '"'));
      if (Array.isArray(parsed)) return parsed.map((item) => String(item));
    } catch {
      const inner = raw.replace(/^\[/, '').replace(/\]$/, '');
      return inner
        .split(',')
        .map((item) => item.trim().replace(/^['"]/, '').replace(/['"]$/, ''))
        .filter(Boolean);
    }
  }
  return [raw];
}

const toRow = (raw: Record<string, unknown>): TechRow => ({
  host: text(raw.host),
  name: text(raw.name),
  basicCategory: text(raw.basic_category),
  category: text(raw.category),
  locality: text(raw.locality),
  region: text(raw.region),
  country: text(raw.country),
  emails: asList(raw.emails),
  phones: asList(raw.phones),
  technologies: text(raw.technologies),
  popularityRank: number(raw.popularity_rank),
  confidence: number(raw.confidence),
  matchedSites: number(raw.matched_sites),
});

const isWordChar = (char: string): boolean => /[a-z0-9]/.test(char);

/**
 * True when the term appears in the row's technology list on a word boundary,
 * so "Shopify" matches "Shopify Plus" and "Analytics" matches "Google
 * Analytics", while "Commerce" does not match "WooCommerce".
 */
export function listsTechnology(row: Pick<TechRow, 'technologies'>, term: string): boolean {
  const needle = term.trim().toLowerCase();
  if (!needle) return false;
  const haystack = row.technologies.toLowerCase();
  let from = 0;
  for (;;) {
    const at = haystack.indexOf(needle, from);
    if (at < 0) return false;
    const before = at === 0 ? '' : haystack.charAt(at - 1);
    const after = haystack.charAt(at + needle.length);
    if ((!before || !isWordChar(before)) && (!after || !isWordChar(after))) return true;
    from = at + 1;
  }
}

interface Table {
  file: AsyncBuffer;
  meta: ParquetMetadata;
  groups: { start: number; end: number }[];
  rows: number;
}

let table: Promise<Table> | null = null;

const openTable = (): Promise<Table> => {
  if (!table) {
    table = (async () => {
      const api = await loadReader();
      const head = await fetch(TABLE, { headers: { Range: 'bytes=0-3' }, cache: 'no-store' });
      const size = Number(head.headers.get('content-range')?.split('/')[1]);
      if (head.status !== 206 || !size) throw new Error('The table answered ' + head.status + '.');
      const file = remoteBuffer(TABLE, size);
      const meta = await api.parquetMetadataAsync(file);
      const groups: Table['groups'] = [];
      let start = 0;
      for (const group of meta.row_groups ?? []) {
        const end = start + Number(group.num_rows ?? 0);
        groups.push({ start, end });
        start = end;
      }
      return { file, meta, groups, rows: start };
    })().catch((error: unknown) => {
      table = null;
      throw error;
    });
  }
  return table;
};

const DETAILS = [
  'host', 'name', 'basic_category', 'category', 'locality', 'region', 'country',
  'emails', 'phones', 'popularity_rank', 'confidence', 'matched_sites',
];

/** Every row of one row group whose technology list names the term. */
const readGroup = async (source: Table, index: number, term: string): Promise<TechRow[]> => {
  const api = await loadReader();
  const { start, end } = source.groups[index];
  const read = (columns: string[], rowStart: number, rowEnd: number) =>
    api.parquetReadObjects({
      file: source.file, metadata: source.meta, columns, rowStart, rowEnd, compressors: api.compressors,
    });
  const stacks = (await read(['technologies'], start, end)).map((row) => text(row.technologies));
  const hits: number[] = [];
  stacks.forEach((technologies, at) => {
    if (listsTechnology({ technologies }, term)) hits.push(at);
  });
  if (!hits.length) return [];
  const first = hits[0];
  const details = await read(DETAILS, start + first, start + hits[hits.length - 1] + 1);
  return hits.map((at) => toRow({ ...details[at - first], technologies: stacks[at] }));
};

/** Where a search stopped. Pass it back to carry on. */
export interface TechCursor {
  group: number;
  /** Matches already read but not handed out yet. */
  pending: TechRow[];
  found: number;
}

export interface TechPage {
  rows: TechRow[];
  cursor: TechCursor;
  scanned: number;
  tableRows: number;
  done: boolean;
}

const scannedRows = (source: Table, group: number): number => (group ? source.groups[group - 1].end : 0);

const readable = (error: unknown): Error =>
  new Error(
    'The technology table could not be read (' +
      (error instanceof Error ? error.message : 'unknown error') +
      ') Check the connection and press Try again.',
  );

/** The next page of matches, reading only as many row groups as it needs. */
export async function findTechnology(
  term: string,
  from?: TechCursor,
  onProgress?: (scanned: number, tableRows: number) => void,
): Promise<TechPage> {
  try {
    const source = await openTable();
    let { group, pending, found } = from ?? { group: 0, pending: [], found: 0 };
    const stop = group + GROUPS_PER_SEARCH;
    while (pending.length < PAGE_SIZE && group < source.groups.length && group < stop) {
      const matches = await readGroup(source, group, term);
      pending = [...pending, ...matches];
      found += matches.length;
      group += 1;
      onProgress?.(scannedRows(source, group), source.rows);
    }
    const cursor = { group, pending: pending.slice(PAGE_SIZE), found };
    return {
      rows: pending.slice(0, PAGE_SIZE),
      cursor,
      scanned: scannedRows(source, group),
      tableRows: source.rows,
      done: group >= source.groups.length && !cursor.pending.length,
    };
  } catch (error) {
    throw readable(error);
  }
}

/** Reads the whole table in order. Returns false when stopped early. */
export async function exportTechnology(
  term: string,
  onRows: (rows: TechRow[], scanned: number, tableRows: number) => Promise<void>,
  stopped: () => boolean,
): Promise<boolean> {
  let source: Table;
  try {
    source = await openTable();
  } catch (error) {
    throw readable(error);
  }
  for (let group = 0; group < source.groups.length; group += 1) {
    if (stopped()) return false;
    let rows: TechRow[] | null = null;
    for (let attempt = 1; !rows; attempt += 1) {
      try {
        rows = await readGroup(source, group, term);
      } catch (error) {
        // A long export can hit the host's rate limit; wait it out before giving up.
        if (attempt === 4) throw readable(error);
        for (let second = 0; second < attempt * 20; second += 1) {
          if (stopped()) return false;
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
    }
    await onRows(rows, scannedRows(source, group + 1), source.rows);
  }
  return true;
}
