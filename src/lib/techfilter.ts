/**
 * Client for the Hugging Face datasets-server search API over the public
 * Money-Leaks technology table: 33,374,164 business websites, one
 * comma-separated technology list per host.
 *
 * The search endpoint is full-text across every column, so a query can also
 * match a company name or an email. listsTechnology() checks the technology
 * column itself and is what the page uses to keep only real stack matches.
 */

const ENDPOINT = 'https://datasets-server.huggingface.co/search';
const DATASET = 'Jurajbrando/Money-Leaks';

/** The endpoint refuses length above 100. */
export const PAGE_SIZE = 100;
/** Keep the browser responsive; the whole table is downloadable as a file. */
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

export interface TechSearchResult {
  total: number;
  rows: TechRow[];
}

export interface SearchRetryInfo {
  /** The attempt that just failed, counting from 1. */
  attempt: number;
  total: number;
  waitMs: number;
}

export interface SearchOptions {
  onRetry?: (info: SearchRetryInfo) => void;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const number = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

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
  id: text(raw.id),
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
export function listsTechnology(row: TechRow, term: string): boolean {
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

const ATTEMPTS = 3;
const ATTEMPT_TIMEOUT_MS = 45000;
const MAX_WAIT_MS = 20000;
const TRANSIENT = new Set([429, 502, 503, 504]);

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

const fetchPage = async (query: string, offset: number): Promise<Response> => {
  const params = new URLSearchParams({
    dataset: DATASET,
    config: 'default',
    split: 'train',
    query: query.trim(),
    offset: String(offset),
    length: String(PAGE_SIZE),
  });
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
  try {
    return await fetch(ENDPOINT + '?' + params.toString(), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
};

const parsePage = async (response: Response): Promise<TechSearchResult> => {
  const body: unknown = await response.json();
  const payload = body as { num_rows_total?: unknown; rows?: unknown };
  const total = typeof payload.num_rows_total === 'number' ? payload.num_rows_total : 0;
  const rawRows = Array.isArray(payload.rows) ? payload.rows : [];
  const rows = rawRows.map((entry) => {
    const wrapper = entry as { row?: unknown };
    const record = wrapper.row && typeof wrapper.row === 'object' ? (wrapper.row as Record<string, unknown>) : {};
    return toRow(record);
  });
  return { total, rows };
};

/**
 * Hugging Face rebuilds the search index whenever the dataset changes and
 * answers 503 with a Retry-After header while it loads. Retry a few times, and
 * report each wait so the page can say what is happening.
 */
export async function searchTechnology(
  query: string,
  offset = 0,
  options: SearchOptions = {},
): Promise<TechSearchResult> {
  let lastStatus = 0;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    let response: Response;
    try {
      response = await fetchPage(query, offset);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('The index did not answer within 45 seconds. Press Try again.');
      }
      throw new Error('The browser could not reach the search index. Check the connection and press Try again.');
    }

    if (response.ok) return parsePage(response);

    lastStatus = response.status;
    if (!TRANSIENT.has(response.status) || attempt === ATTEMPTS) break;

    const header = Number(response.headers.get('retry-after'));
    const waitMs = Math.min(Number.isFinite(header) && header > 0 ? header * 1000 : 6000, MAX_WAIT_MS);
    options.onRetry?.({ attempt, total: ATTEMPTS, waitMs });
    await sleep(waitMs);
  }

  if (lastStatus === 503) {
    throw new Error(
      'The public index is rebuilding right now. Hugging Face reloads it after the dataset changes, which usually takes a few minutes. Wait a moment and press Try again, or download the full table from the dataset page.',
    );
  }
  if (lastStatus === 429) {
    throw new Error('The public index is rate-limiting this browser. Wait a minute and press Try again.');
  }
  if (lastStatus === 422) {
    throw new Error('The index could not read that search. Try a shorter technology name.');
  }
  throw new Error('The search index answered with ' + lastStatus + '. Press Try again in a moment.');
}
