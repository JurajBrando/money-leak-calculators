/**
 * Reads the Money-Leaks technology table straight from Hugging Face:
 * places_tech.parquet, 18,312,645 business websites, one comma-separated
 * technology list per row.
 *
 * The file is 1.79 GB in 150 row groups, and every technology is spread evenly
 * across them. Each step reads the technology column of one group (about 4 MB),
 * then the remaining columns only when that group has a match. Nothing depends
 * on the datasets-server search index, which stops working whenever files with
 * different columns are added to the dataset.
 */
import { loadReader, remoteBuffer } from './overtureleads';

const TABLE = 'https://huggingface.co/datasets/Jurajbrando/Money-Leaks/resolve/main/places_tech.parquet';
const TABLE_BYTES = 1793281930;

const DETAILS = [
  'host',
  'name',
  'basic_category',
  'category',
  'locality',
  'region',
  'country',
  'emails',
  'phones',
  'confidence',
  'popularity_rank',
  'matched_sites',
];

/** Rows shown per step on the page. */
export const PAGE_SIZE = 100;
/** Keep the browser responsive; the CSV export has no limit. */
export const MAX_ROWS = 2000;

export const TECH_SUGGESTIONS = [
  'Shopify',
  'WooCommerce',
  'WordPress',
  'HubSpot',
  'Klaviyo',
  'Google Analytics',
];

export interface TechRow {
  id: string;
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

interface Group {
  start: number;
  end: number;
}

interface Table {
  groups: Group[];
  rows: number;
  read: (group: Group, columns: string[]) => Promise<Record<string, unknown>[]>;
}

export interface TechStep {
  rows: TechRow[];
  /** Row groups read so far, out of groupCount. */
  groupsRead: number;
  groupCount: number;
  /** Websites checked so far, out of tableRows. */
  rowsRead: number;
  tableRows: number;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const number = (value: unknown): number | null => {
  if (typeof value === 'bigint') return Number(value);
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item !== '') : [];

const isWordChar = (char: string): boolean => /[a-z0-9]/.test(char);

/**
 * True when the term appears in a technology list on a word boundary, so
 * "Shopify" matches "Shopify Plus" and "Analytics" matches "Google Analytics",
 * while "Commerce" does not match "WooCommerce".
 */
export function listsTechnology(technologies: string, term: string): boolean {
  const needle = term.trim().toLowerCase();
  if (!needle) return false;
  const haystack = technologies.toLowerCase();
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

/** Matches in the whole table, projected from the websites checked so far. */
export const estimateMatches = (matches: number, step: Pick<TechStep, 'rowsRead' | 'tableRows'>): number =>
  step.rowsRead ? Math.round((matches / step.rowsRead) * step.tableRows) : 0;

let table: Promise<Table> | null = null;

const openTable = (): Promise<Table> => {
  if (!table) {
    table = (async () => {
      const reader = await loadReader();
      const file = remoteBuffer(TABLE, TABLE_BYTES);
      const metadata = await reader.parquetMetadataAsync(file);
      const groups: Group[] = [];
      let rows = 0;
      for (const group of metadata.row_groups ?? []) {
        const count = Number(group.num_rows ?? 0);
        groups.push({ start: rows, end: rows + count });
        rows += count;
      }
      if (!groups.length) throw new Error('The technology file has no rows.');
      return {
        groups,
        rows,
        read: (group: Group, columns: string[]) =>
          reader.parquetReadObjects({
            file,
            metadata,
            columns,
            rowStart: group.start,
            rowEnd: group.end,
            compressors: reader.compressors,
          }),
      };
    })().catch((error: unknown) => {
      table = null;
      throw error;
    });
  }
  return table;
};

/** Read one row group and return the websites in it that list the technology. */
export async function readTechnology(term: string, groupIndex: number): Promise<TechStep> {
  const source = await openTable();
  const progress = { groupCount: source.groups.length, tableRows: source.rows };
  const group = source.groups[groupIndex];
  if (!group) return { ...progress, rows: [], groupsRead: source.groups.length, rowsRead: source.rows };

  const stacks = (await source.read(group, ['technologies'])).map((row) => text(row.technologies));
  const matches: number[] = [];
  stacks.forEach((stack, index) => {
    if (listsTechnology(stack, term)) matches.push(index);
  });

  const details = matches.length ? await source.read(group, DETAILS) : [];
  const rows = matches.map((index): TechRow => {
    const raw = details[index] ?? {};
    return {
      id: String(group.start + index),
      host: text(raw.host),
      name: text(raw.name),
      basicCategory: text(raw.basic_category),
      category: text(raw.category),
      locality: text(raw.locality),
      region: text(raw.region),
      country: text(raw.country),
      emails: list(raw.emails),
      phones: list(raw.phones),
      technologies: stacks[index],
      popularityRank: number(raw.popularity_rank),
      confidence: number(raw.confidence),
      matchedSites: number(raw.matched_sites),
    };
  });
  return { ...progress, rows, groupsRead: groupIndex + 1, rowsRead: group.end };
}
