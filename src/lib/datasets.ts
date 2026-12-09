/** Readers for the open datasets the free tools run on. Everything here is a
 *  plain fetch from Hugging Face, which sends CORS headers for these repos, so
 *  the browser reads the file directly and nothing passes through a server. */

export const HF = 'https://huggingface.co/datasets';

export const HIRING = {
  page: `${HF}/cleanyield/weekly-tech-hiring-index`,
  company: `${HF}/cleanyield/weekly-tech-hiring-index/resolve/main/company_weekly.csv`,
  tech: `${HF}/cleanyield/weekly-tech-hiring-index/resolve/main/tech_weekly.csv`,
};

export const NEWCOS = {
  page: `${HF}/tacps126/new-company-registrations`,
  jsonl: `${HF}/tacps126/new-company-registrations/resolve/main/data/latest.jsonl`,
};

export const CONTRACTS = {
  page: `${HF}/HarshitKZ/contract-wins-2019-2026`,
  sample: `${HF}/HarshitKZ/contract-wins-2019-2026/resolve/main/contract_wins_2019_2026_sample.csv`,
};

const textCache = new Map<string, Promise<string>>();

export function fetchText(url: string): Promise<string> {
  const cached = textCache.get(url);
  if (cached) return cached;
  const request = fetch(url).then((response) => {
    if (!response.ok) throw new Error(`The dataset answered ${response.status}. Try again in a moment.`);
    return response.text();
  });
  request.catch(() => textCache.delete(url));
  textCache.set(url, request);
  return request;
}

export interface Csv {
  header: string[];
  rows: string[][];
}

/** Quote-aware CSV reader. The registry files carry commas inside fields. */
export function parseCsv(text: string): Csv {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  const header = (rows.shift() ?? []).map((cell) => cell.trim());
  return { header, rows };
}

export function columnIndex(header: string[]): Record<string, number> {
  const index: Record<string, number> = {};
  header.forEach((name, position) => {
    index[name] = position;
  });
  return index;
}

export const num = (value?: string | null): number | null => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const pct = (value: number | null): string => (value === null ? '--' : `${Math.round(value * 100)}%`);

export interface HiringRow {
  week: string;
  company: string;
  ats: string;
  open: number | null;
  added: number | null;
  closed: number | null;
  remote: number | null;
  salaryShare: number | null;
  salary: number | null;
  departments: string[];
  countries: number | null;
}

export function parseHiring(text: string): HiringRow[] {
  const { header, rows } = parseCsv(text);
  const at = columnIndex(header);
  return rows.map((row) => ({
    week: row[at.week] ?? '',
    company: row[at.company] ?? '',
    ats: row[at.ats] ?? '',
    open: num(row[at.open_jobs]),
    added: num(row[at.new_jobs]),
    closed: num(row[at.closed_jobs]),
    remote: num(row[at.remote_share]),
    salaryShare: num(row[at.with_salary_share]),
    salary: num(row[at.median_annual_salary_usd]),
    departments: (row[at.top_departments] ?? '').split(';').map((item) => item.trim()).filter(Boolean),
    countries: num(row[at.countries]),
  }));
}

export interface TechRow {
  week: string;
  technology: string;
  jobs: number | null;
  companies: number | null;
  share: number | null;
  change: number | null;
}

export function parseTech(text: string): TechRow[] {
  const { header, rows } = parseCsv(text);
  const at = columnIndex(header);
  return rows.map((row) => ({
    week: row[at.week] ?? '',
    technology: row[at.technology] ?? '',
    jobs: num(row[at.jobs_mentioning]),
    companies: num(row[at.companies_mentioning]),
    share: num(row[at.share_of_jobs]),
    change: num(row[at.change_vs_prev_week]),
  }));
}

export interface NewCompany {
  name: string;
  country: string;
  city: string;
  region: string;
  postcode: string;
  street: string;
  industry: string;
  industryCode: string;
  legalForm: string;
  registered: string;
  source: string;
  status: string;
  url: string;
}

interface RawNewCompany {
  address?: { city?: string; country?: string; postcode?: string; region?: string; street?: string };
  country?: string;
  industry?: string;
  industryCode?: string;
  legalForm?: string;
  name?: string;
  registeredOn?: string;
  source?: string;
  status?: string;
  url?: string;
}

export function parseNewCompanies(text: string): NewCompany[] {
  const out: NewCompany[] = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let raw: RawNewCompany;
    try {
      raw = JSON.parse(trimmed) as RawNewCompany;
    } catch {
      continue;
    }
    if (!raw.name) continue;
    out.push({
      name: raw.name,
      country: raw.country ?? raw.address?.country ?? '',
      city: raw.address?.city ?? '',
      region: raw.address?.region ?? '',
      postcode: raw.address?.postcode ?? '',
      street: raw.address?.street ?? '',
      industry: raw.industry ?? '',
      industryCode: raw.industryCode ?? '',
      legalForm: raw.legalForm ?? '',
      registered: raw.registeredOn ?? '',
      source: raw.source ?? '',
      status: raw.status ?? '',
      url: raw.url ?? '',
    });
  }
  return out;
}

export interface Contract {
  id: string;
  date: string;
  year: string;
  contractor: string;
  domain: string;
  country: string;
  sector: string;
  client: string;
  clientCountry: string;
  clientType: string;
  type: string;
  value: number | null;
  newsSource: string;
  newsUrl: string;
}

export function parseContracts(text: string): Contract[] {
  const { header, rows } = parseCsv(text);
  const at = columnIndex(header);
  return rows.map((row) => ({
    id: row[at.contract_id] ?? '',
    date: row[at.date] ?? '',
    year: row[at.year] ?? '',
    contractor: row[at.contractor_name] ?? '',
    domain: row[at.contractor_domain] ?? '',
    country: row[at.contractor_country] ?? '',
    sector: row[at.sector] ?? '',
    client: row[at.client_name] ?? '',
    clientCountry: row[at.client_country] ?? '',
    clientType: row[at.client_type] ?? '',
    type: row[at.contract_type] ?? '',
    value: num(row[at.value_usd]),
    newsSource: row[at.news_source] ?? '',
    newsUrl: row[at.news_url] ?? '',
  }));
}

export const money = (value: number | null): string => {
  if (value === null) return '--';
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `$${Math.round(value / 1e3)}K`;
  return `$${Math.round(value)}`;
};
