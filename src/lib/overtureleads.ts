/**
 * Reads Overture's public Places release straight from its S3 bucket, one row
 * group at a time. Every parquet file carries the bounding box of each row
 * group in its footer, so the page keeps only the groups that touch the chosen
 * country and fetches a few megabytes instead of the 12 GB release.
 *
 * The parquet reader (hyparquet) is loaded from a pinned CDN build at run time.
 * It is a pure ES module that reads parquet over HTTP range requests: no
 * worker, no WebAssembly to initialise, no key and no account.
 */

import { latestRelease } from '@/lib/overture';
import type { CountryBox, CountryRect } from '@/lib/overtureCountries';

const STAC = 'https://stac.overturemaps.org';

/** Pinned builds of the parquet reader; a test can point these at local copies. */
export const READER_SOURCES = {
  parquet: 'https://cdn.jsdelivr.net/npm/hyparquet@1.35.0/+esm',
  compressors: 'https://cdn.jsdelivr.net/npm/hyparquet-compressors@1.1.5/+esm',
};

/** Row groups read per scan. Slovakia needs 47; large countries are sampled. */
export const MAX_GROUPS = 48;
/** Rows kept per scan, so the page and the CSV stay usable. */
export const ROW_LIMIT = 20000;
/** Contiguous row groups merged into one read. */
const GROUPS_PER_READ = 3;

/** Columns read from each row group. Geometry is left behind: bbox is enough. */
const COLUMNS = [
  'id',
  'names',
  'basic_category',
  'taxonomy',
  'addresses',
  'phones',
  'websites',
  'emails',
  'socials',
  'bbox',
  'confidence',
];

export interface LeadRow {
  id: string;
  name: string;
  category: string;
  taxonomy: string;
  hierarchy: string[];
  street: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
  phone: string;
  website: string;
  email: string;
  social: string;
  lat: number | null;
  lon: number | null;
  confidence: number | null;
}

export interface ScanProgress {
  phase: 'index' | 'headers' | 'scan';
  filesDone: number;
  filesTotal: number;
  groupsDone: number;
  groupsTotal: number;
  matches: number;
}

export interface LeadScan {
  release: string;
  country: CountryBox;
  rows: LeadRow[];
  groupsDone: number;
  groupsTotal: number;
  groupsAvailable: number;
  rowsScanned: number;
  sampled: boolean;
  capped: boolean;
  nextGroup: number;
}

export interface ScanOptions {
  country: CountryBox;
  /** Business type, matched against Overture's category and taxonomy. */
  term: string;
  /** Optional city or postcode filter, accent-insensitive. */
  city?: string;
  /** Keep only rows that carry a phone, a website or an email. */
  contactOnly: boolean;
  /** Index into the country's row-group queue; 0 starts from the top. */
  startGroup?: number;
  limit?: number;
  onProgress?: (progress: ScanProgress) => void;
  onExportRows?: (rows: LeadRow[]) => Promise<void>;
  release?: string;
}

/* ---------- the parquet reader ---------- */

interface AsyncBuffer {
  byteLength: number;
  slice(start: number, end?: number): Promise<ArrayBuffer>;
}

interface Statistics {
  min?: unknown;
  max?: unknown;
  min_value?: unknown;
  max_value?: unknown;
}

interface ColumnChunk {
  meta_data?: { path_in_schema?: string[]; statistics?: Statistics };
}

interface RowGroup {
  num_rows?: number | bigint;
  columns?: ColumnChunk[];
}

interface ParquetMetadata {
  num_rows?: number | bigint;
  row_groups?: RowGroup[];
}

interface HyparquetApi {
  asyncBufferFromUrl: (options: { url: string; byteLength?: number }) => Promise<AsyncBuffer>;
  parquetMetadataAsync: (file: AsyncBuffer) => Promise<ParquetMetadata>;
  parquetReadObjects: (options: {
    file: AsyncBuffer;
    metadata?: ParquetMetadata;
    columns?: string[];
    rowStart?: number;
    rowEnd?: number;
    filter?: Record<string, unknown>;
    compressors?: Record<string, unknown>;
  }) => Promise<Record<string, unknown>[]>;
}

interface Reader extends HyparquetApi {
  compressors: Record<string, unknown>;
}

/* A bare import() keeps Vite from trying to resolve a CDN URL at build time. */
const loadModule = (url: string): Promise<unknown> =>
  (new Function('u', 'return import(u)') as (u: string) => Promise<unknown>)(url);

let reader: Promise<Reader> | null = null;

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A byte range reader over HTTPS. Chrome occasionally drops one of the many
 * parallel range reads a parquet footer triggers, so reads go through a small
 * queue and are retried; each retry costs a few kilobytes, not the file.
 */
const remoteBuffer = (url: string, byteLength: number): AsyncBuffer => {
  const limit = 6;
  let active = 0;
  const waiting: (() => void)[] = [];
  const acquire = (): Promise<void> =>
    new Promise((resolve) => {
      if (active < limit) {
        active += 1;
        resolve();
        return;
      }
      waiting.push(() => {
        active += 1;
        resolve();
      });
    });
  const release = (): void => {
    active -= 1;
    waiting.shift()?.();
  };

  const read = async (start: number, end?: number): Promise<ArrayBuffer> => {
    const last = end === undefined ? '' : String(end - 1);
    let failure: unknown = null;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      await acquire();
      try {
        const response = await fetch(url, {
          cache: 'no-store',
          headers: { Range: 'bytes=' + start + '-' + last },
        });
        if (response.status === 206) return await response.arrayBuffer();
        if (response.status === 200) {
          const whole = await response.arrayBuffer();
          return end === undefined ? whole.slice(start) : whole.slice(start, end);
        }
        failure = new Error('A range read answered ' + response.status + '.');
      } catch (error) {
        failure = error;
      } finally {
        release();
      }
      await wait(150 * (attempt + 1));
    }
    throw failure instanceof Error ? failure : new Error('A range read failed.');
  };

  return { byteLength, slice: read };
};

const loadReader = (): Promise<Reader> => {
  if (!reader) {
    reader = Promise.all([loadModule(READER_SOURCES.parquet), loadModule(READER_SOURCES.compressors)])
      .then(([parquet, compressors]) => {
        const api = parquet as Partial<HyparquetApi>;
        const pack = compressors as { compressors?: Record<string, unknown> };
        if (
          typeof api.asyncBufferFromUrl !== 'function' ||
          typeof api.parquetMetadataAsync !== 'function' ||
          typeof api.parquetReadObjects !== 'function' ||
          !pack.compressors
        ) {
          throw new Error('The parquet reader did not load.');
        }
        return { ...(api as HyparquetApi), compressors: pack.compressors };
      })
      .catch((error: unknown) => {
        reader = null;
        throw error;
      });
  }
  return reader;
};

/* ---------- the release index ---------- */

interface StacLink {
  rel?: string;
  href?: string;
}

interface StacItem {
  id?: string;
  bbox?: number[];
  assets?: { aws?: { href?: string; 'file:size'?: number } };
  properties?: { num_rows?: number };
}

const getJson = async <T,>(url: string): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('The release index answered ' + response.status + '.');
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

interface PlaceFile {
  id: string;
  url: string;
  size: number;
  rect: CountryRect;
}

const placeFiles = new Map<string, Promise<PlaceFile[]>>();

/** One STAC item per parquet file, each with the file's bounding box and size. */
const listPlaceFiles = (release: string): Promise<PlaceFile[]> => {
  const cached = placeFiles.get(release);
  if (cached) return cached;
  const pending = (async () => {
    const collection = await getJson<{ links?: StacLink[] }>(
      STAC + '/' + release + '/places/place/collection.json',
    );
    const hrefs = (collection.links ?? [])
      .filter((link) => link.rel === 'item' && link.href)
      .map((link) => link.href as string);
    const items = await Promise.all(hrefs.map((href) => getJson<StacItem>(href)));
    const files: PlaceFile[] = [];
    for (const item of items) {
      const url = item.assets?.aws?.href;
      const bbox = item.bbox;
      if (!url || !bbox || bbox.length < 4) continue;
      files.push({
        id: item.id ?? url,
        url,
        size: Number(item.assets?.aws?.['file:size'] ?? 0),
        rect: [bbox[0], bbox[1], bbox[2], bbox[3]],
      });
    }
    return files;
  })().catch((error: unknown) => {
    placeFiles.delete(release);
    throw error;
  });
  placeFiles.set(release, pending);
  return pending;
};

/* ---------- row groups ---------- */

interface GroupRef {
  start: number;
  end: number;
  rows: number;
  rect: CountryRect | null;
}

interface FileInfo {
  file: AsyncBuffer;
  meta: ParquetMetadata;
  groups: GroupRef[];
}

const number = (value: unknown): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'bigint') return Number(value);
  return null;
};

const statMin = (stats?: Statistics): number | null => number(stats?.min_value ?? stats?.min);
const statMax = (stats?: Statistics): number | null => number(stats?.max_value ?? stats?.max);

const columnStats = (group: RowGroup, path: string): Statistics | undefined =>
  (group.columns ?? []).find(
    (column) => (column.meta_data?.path_in_schema ?? []).join('.') === path,
  )?.meta_data?.statistics;

const groupRect = (group: RowGroup): CountryRect | null => {
  const west = statMin(columnStats(group, 'bbox.xmin'));
  const east = statMax(columnStats(group, 'bbox.xmax'));
  const south = statMin(columnStats(group, 'bbox.ymin'));
  const north = statMax(columnStats(group, 'bbox.ymax'));
  if (west === null || east === null || south === null || north === null) return null;
  return [west, south, east, north];
};

const fileInfo = new Map<string, Promise<FileInfo>>();

/** Opens one file, reads its footer and lists its row groups with offsets. */
const openFile = (file: PlaceFile): Promise<FileInfo> => {
  const cached = fileInfo.get(file.url);
  if (cached) return cached;
  const pending = (async () => {
    const api = await loadReader();
    const opened = await api.asyncBufferFromUrl({ url: file.url, byteLength: file.size || undefined });
    const buffer = remoteBuffer(file.url, file.size || opened.byteLength);
    const meta = await api.parquetMetadataAsync(buffer);
    const groups: GroupRef[] = [];
    let start = 0;
    for (const group of meta.row_groups ?? []) {
      const rows = Number(group.num_rows ?? 0);
      groups.push({ start, end: start + rows, rows, rect: groupRect(group) });
      start += rows;
    }
    return { file: buffer, meta, groups };
  })().catch((error: unknown) => {
    fileInfo.delete(file.url);
    throw error;
  });
  fileInfo.set(file.url, pending);
  return pending;
};

const touches = (rect: CountryRect | null, boxes: CountryRect[]): boolean => {
  if (!rect) return true;
  return boxes.some(
    (box) => rect[0] <= box[2] && rect[2] >= box[0] && rect[1] <= box[3] && rect[3] >= box[1],
  );
};

interface QueueEntry {
  url: string;
  start: number;
  end: number;
  groups: number;
}

/** Every row group that touches the country, in file order. */
const countryQueue = async (
  release: string,
  country: CountryBox,
  onProgress?: (progress: ScanProgress) => void,
): Promise<QueueEntry[]> => {
  const files = (await listPlaceFiles(release)).filter((file) => touches(file.rect, country.boxes));
  const total = files.length;
  let done = 0;
  const infos = await Promise.all(
    files.map((file) =>
      openFile(file).then((info) => {
        done += 1;
        onProgress?.({
          phase: 'headers',
          filesDone: done,
          filesTotal: total,
          groupsDone: 0,
          groupsTotal: 0,
          matches: 0,
        });
        return info;
      }),
    ),
  );
  const queue: QueueEntry[] = [];
  for (let index = 0; index < infos.length; index += 1) {
    const info = infos[index];
    const url = files[index].url;
    for (const group of info.groups) {
      if (!touches(group.rect, country.boxes)) continue;
      queue.push({ url, start: group.start, end: group.end, groups: 1 });
    }
  }
  return queue;
};

/* ---------- rows ---------- */

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const record = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};

const toLead = (raw: Record<string, unknown>): LeadRow | null => {
  const names = record(raw.names);
  const name = text(names.primary);
  if (!name) return null;
  const taxonomy = record(raw.taxonomy);
  const address = record(list(raw.addresses)[0]);
  const bbox = record(raw.bbox);
  const social = list(raw.socials)[0];
  return {
    id: text(raw.id),
    name,
    category: text(raw.basic_category),
    taxonomy: text(taxonomy.primary),
    hierarchy: list(taxonomy.hierarchy).map(text).filter(Boolean),
    street: text(address.freeform),
    city: text(address.locality),
    region: text(address.region),
    postcode: text(address.postcode),
    country: text(address.country).toUpperCase(),
    phone: text(list(raw.phones)[0]),
    website: text(list(raw.websites)[0]),
    email: text(list(raw.emails)[0]),
    social: text(social) || text(record(social).url),
    lat: number(bbox.ymin),
    lon: number(bbox.xmin),
    confidence: number(raw.confidence),
  };
};

/* ---------- business types ---------- */

/** Plain words people type, mapped to Overture's taxonomy fragments. */
const SYNONYMS: Record<string, string[]> = {
  dentist: ['dentist', 'dental'],
  dental: ['dentist', 'dental'],
  orthodontist: ['orthodont'],
  doctor: ['doctor', 'physician', 'medical'],
  clinic: ['clinic', 'health_care'],
  hospital: ['hospital'],
  pharmacy: ['pharmacy', 'drugstore'],
  vet: ['veterinar'],
  veterinarian: ['veterinar'],
  lawyer: ['legal', 'attorney'],
  attorney: ['legal', 'attorney'],
  legal: ['legal'],
  accountant: ['accountant', 'accounting'],
  bookkeeper: ['bookkeep', 'accounting'],
  plumber: ['plumb'],
  plumbing: ['plumb'],
  electrician: ['electrician', 'electrical'],
  carpenter: ['carpenter', 'carpentry'],
  contractor: ['contractor', 'construction'],
  construction: ['construction', 'contractor'],
  roofer: ['roof'],
  painter: ['paint'],
  'car repair': ['automotive_repair', 'auto_repair', 'car_repair'],
  'auto repair': ['automotive_repair', 'auto_repair'],
  mechanic: ['automotive_repair', 'auto_repair'],
  garage: ['automotive_repair', 'auto_repair'],
  'car wash': ['car_wash'],
  carwash: ['car_wash'],
  tire: ['tire', 'tyre'],
  tyres: ['tire', 'tyre'],
  dealership: ['auto_dealer', 'car_dealer'],
  hairdresser: ['hair_salon', 'hairdresser', 'barber'],
  'hair salon': ['hair_salon', 'hairdresser'],
  barber: ['barber', 'hair_salon'],
  'beauty salon': ['beauty_salon', 'beauty'],
  beautician: ['beauty_salon', 'beauty'],
  spa: ['spa'],
  massage: ['massage'],
  nail: ['nail_salon', 'nail'],
  gym: ['gym', 'fitness'],
  fitness: ['gym', 'fitness'],
  'personal trainer': ['personal_trainer', 'fitness'],
  supermarket: ['supermarket', 'grocery'],
  grocery: ['grocery'],
  bakery: ['bakery'],
  butcher: ['butcher'],
  florist: ['florist', 'flowers'],
  'pet shop': ['pet_store', 'pet_care'],
  hotel: ['hotel', 'lodging'],
  guesthouse: ['guest_house', 'lodging'],
  hostel: ['hostel', 'lodging'],
  restaurant: ['restaurant'],
  cafe: ['cafe', 'coffee'],
  coffee: ['coffee', 'cafe'],
  bar: ['bar'],
  pub: ['pub'],
  school: ['school'],
  kindergarten: ['preschool', 'kindergarten'],
  nursery: ['preschool', 'childcare'],
  university: ['university', 'college'],
  'real estate': ['real_estate'],
  realtor: ['real_estate'],
  'estate agent': ['real_estate'],
  insurance: ['insurance'],
  bank: ['bank'],
  travel: ['travel'],
  laundry: ['laundry'],
  tailor: ['tailor'],
  'dry cleaner': ['dry_clean'],
  photographer: ['photograph'],
  software: ['software', 'computer'],
  marketing: ['marketing', 'advertising'],
  'advertising agency': ['advertising'],
};

const fold = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const haystack = (lead: LeadRow): string =>
  fold([lead.category, lead.taxonomy, ...lead.hierarchy].join(' ')).replace(/[^a-z0-9]+/g, '_');

const tokenHit = (tokens: string[], fragment: string): boolean => {
  if (fragment.includes('_')) return tokens.join('_').includes(fragment);
  return tokens.some(
    (token) => token === fragment || (fragment.length >= 4 && token.startsWith(fragment)),
  );
};

/** A phrase matches when every word in it matches; phrases are separated by commas. */
export interface TermMatcher {
  phrases: string[][];
}

export const termMatcher = (term: string): TermMatcher | null => {
  const phrases = term
    .split(',')
    .map((part) => fold(part).trim())
    .filter(Boolean);
  if (!phrases.length) return null;
  return {
    phrases: phrases.map((phrase) => {
      const direct = SYNONYMS[phrase.replace(/\s+/g, ' ')];
      if (direct) return direct.map(fold);
      return phrase.split(/[^a-z0-9]+/).filter(Boolean);
    }),
  };
};

const matchesTerm = (lead: LeadRow, matcher: TermMatcher | null): boolean => {
  if (!matcher) return true;
  const hay = haystack(lead);
  const tokens = hay.split('_').filter(Boolean);
  return matcher.phrases.some((phrase) =>
    phrase.every((fragment) => tokenHit(tokens, fragment) || tokenHit(tokens, fragment.replace(/s$/, ''))),
  );
};

const matchesCity = (lead: LeadRow, city: string): boolean => {
  const needle = fold(city).trim();
  if (!needle) return true;
  return fold(lead.city + ' ' + lead.postcode).includes(needle);
};

const hasContact = (lead: LeadRow): boolean => Boolean(lead.phone || lead.website || lead.email);

const insideCountry = (lead: LeadRow, country: CountryBox): boolean => {
  if (lead.country) return lead.country === country.code;
  const { lat, lon } = lead;
  if (lat === null || lon === null) return false;
  return country.boxes.some(
    (box) => lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3],
  );
};

/** The row-group predicate: a group is skipped unless it touches one country box. */
const bboxFilter = (country: CountryBox): Record<string, unknown> => ({
  $or: country.boxes.map(([west, south, east, north]) => ({
    $and: [
      { 'bbox.xmin': { $lte: east } },
      { 'bbox.xmax': { $gte: west } },
      { 'bbox.ymin': { $lte: north } },
      { 'bbox.ymax': { $gte: south } },
    ],
  })),
});

/* ---------- the scan ---------- */

interface Chunk {
  url: string;
  start: number;
  end: number;
  groups: number;
}

/** Merges neighbouring groups of one file so a read covers more rows per request. */
const buildChunks = (entries: QueueEntry[]): Chunk[] => {
  const chunks: Chunk[] = [];
  for (const entry of entries) {
    const last = chunks[chunks.length - 1];
    if (last && last.url === entry.url && last.end === entry.start && last.groups < GROUPS_PER_READ) {
      last.end = entry.end;
      last.groups += 1;
    } else {
      chunks.push({ url: entry.url, start: entry.start, end: entry.end, groups: 1 });
    }
  }
  return chunks;
};

/** Indexes spread across the queue, so a big country is sampled, not clipped. */
const sampleIndexes = (total: number, count: number): number[] => {
  if (total <= count) return Array.from({ length: total }, (_, index) => index);
  const step = total / count;
  return Array.from({ length: count }, (_, index) => Math.floor(index * step));
};

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

/** Files are opened once and kept, so "load more" does not re-read a footer. */
const openFileByUrl = async (release: string, url: string): Promise<FileInfo> => {
  const pending = fileInfo.get(url);
  if (pending) return pending;
  const files = await listPlaceFiles(release);
  const file = files.find((entry) => entry.url === url);
  if (!file) throw new Error('That parquet file is no longer in the release.');
  return openFile(file);
};

export async function scanLeads(options: ScanOptions): Promise<LeadScan> {
  const { country, term, city = '', contactOnly } = options;
  const limit = options.limit ?? ROW_LIMIT;
  const startGroup = options.startGroup ?? 0;
  const report = options.onProgress;

  report?.({
    phase: 'index',
    filesDone: 0,
    filesTotal: 0,
    groupsDone: 0,
    groupsTotal: 0,
    matches: 0,
  });

  const release = options.release ?? await latestRelease();
  const queue = await countryQueue(release, country, report);
  if (!queue.length) {
    return {
      release,
      country,
      rows: [],
      groupsDone: 0,
      groupsTotal: 0,
      groupsAvailable: 0,
      rowsScanned: 0,
      sampled: false,
      capped: false,
      nextGroup: 0,
    };
  }

  const exporting = Boolean(options.onExportRows);
  const sampled = !exporting && queue.length > MAX_GROUPS && startGroup === 0;
  const indexes = sampled
    ? sampleIndexes(queue.length, MAX_GROUPS)
    : Array.from(
        { length: Math.min(MAX_GROUPS, Math.max(0, queue.length - startGroup)) },
        (_, index) => startGroup + index,
      );
  const selected = exporting ? queue : indexes.map((index) => queue[index]);

  const matcher = termMatcher(term);
  const api = await loadReader();
  const filter = bboxFilter(country);
  const rows: LeadRow[] = [];
  const seen = new Set<string>();
  let rowsScanned = 0;
  let groupsDone = 0;
  let matches = 0;
  let capped = false;

  for (const chunk of buildChunks(selected)) {
    const info = await openFileByUrl(release, chunk.url);
    const raw = await api.parquetReadObjects({
      file: info.file,
      metadata: info.meta,
      columns: COLUMNS,
      rowStart: chunk.start,
      rowEnd: chunk.end,
      filter,
      compressors: api.compressors,
    });
    rowsScanned += raw.length;
    groupsDone += chunk.groups;

    for (const item of raw) {
      const lead = toLead(item);
      if (!lead) continue;
      if (!insideCountry(lead, country)) continue;
      if (!matchesTerm(lead, matcher)) continue;
      if (!matchesCity(lead, city)) continue;
      if (contactOnly && !hasContact(lead)) continue;
      if (lead.id && seen.has(lead.id)) continue;
      if (lead.id) seen.add(lead.id);
      rows.push(lead);
      matches += 1;
      if (!exporting && rows.length >= limit) {
        capped = true;
        break;
      }
    }

    if (options.onExportRows) await options.onExportRows(rows.splice(0));
    report?.({
      phase: 'scan',
      filesDone: 0,
      filesTotal: 0,
      groupsDone,
      groupsTotal: selected.length,
      matches,
    });
    if (capped) break;
    await tick();
  }

  return {
    release,
    country,
    rows,
    groupsDone,
    groupsTotal: selected.length,
    groupsAvailable: queue.length,
    rowsScanned,
    sampled,
    capped,
    /* A sample is an estimate; "load more" then continues from the top of the
       queue and the page drops the rows it already has. */
    nextGroup: sampled ? MAX_GROUPS : startGroup + groupsDone,
  };
}



