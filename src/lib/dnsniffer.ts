/* DNSniffer's public API. The search, stats and dataset endpoints answer without
   a key and send Access-Control-Allow-Origin, so the browser can call them
   directly. Everything that touches DNS records needs a key, so it is not used. */

export const API = 'https://dnsniffer.com/api/v1';
export const SITE = 'https://dnsniffer.com';

export interface DomainRow {
  name: string;
  tld: string;
  cert_issuer: { name?: string | null; organization?: string | null } | null;
  first_seen?: string | null;
  cert_valid_from: string | null;
  cert_expires_at: string | null;
  cert_last_seen: string | null;
  in_zone_file_at: string | null;
  dns_last_ok_at: string | null;
}

export interface DomainSearch {
  rows: DomainRow[];
  total: number;
  cursor: string | null;
}

export interface DnsStats {
  domains: number;
  subdomains: number;
  zones: number;
  issuers: number;
  generatedAt: string;
}

export interface DatasetRow {
  id: number;
  name: string;
  description: string | null;
  category: string;
  periodicity: string | null;
  last_updated: string | null;
  row_count: number;
  file_size: number;
  download_url: string | null;
}

export interface DatasetList {
  rows: DatasetRow[];
  cursor: string | null;
}

interface ApiResponse<T> {
  data?: T;
  meta?: { total?: number; next_cursor?: string | null };
  error?: { message?: string };
}
interface StatsResponse {
  total_domains?: number;
  total_subdomains?: number;
  total_tlds?: number;
  total_cert_issuers?: number;
  generated_at?: string;
}
const getJson = async <T>(url: string): Promise<ApiResponse<T> | null> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    const body = await response.json().catch(() => null) as ApiResponse<T> | null;
    if (!response.ok) {
      const message = body?.error?.message ?? 'The API answered ' + response.status + '.';
      throw new Error(message);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
};

export async function searchDomains(options: {
  query: string;
  tld?: string;
  limit?: number;
  cursor?: string | null;
}): Promise<DomainSearch> {
  const params = new URLSearchParams();
  params.set('q', options.query.trim());
  if (options.tld) params.set('tld', options.tld);
  params.set('limit', String(options.limit ?? 25));
  if (options.cursor) params.set('cursor', options.cursor);
  const body = await getJson<DomainRow[]>(API + '/domains?' + params.toString());
  return {
    rows: Array.isArray(body?.data) ? body.data : [],
    total: Number(body?.meta?.total ?? 0),
    cursor: body?.meta?.next_cursor ?? null,
  };
}

export async function dnsStats(): Promise<DnsStats> {
  const body = await getJson<StatsResponse>(API + '/stats');
  const data = body?.data ?? {};
  return {
    domains: Number(data.total_domains ?? 0),
    subdomains: Number(data.total_subdomains ?? 0),
    zones: Number(data.total_tlds ?? 0),
    issuers: Number(data.total_cert_issuers ?? 0),
    generatedAt: String(data.generated_at ?? ''),
  };
}

export async function listDatasets(category?: string, cursor?: string | null): Promise<DatasetList> {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (cursor) params.set('cursor', cursor);
  const query = params.toString();
  const body = await getJson<DatasetRow[]>(API + '/datasets' + (query ? '?' + query : ''));
  return {
    rows: Array.isArray(body?.data) ? body.data : [],
    cursor: body?.meta?.next_cursor ?? null,
  };
}

export const datasetUrl = (path?: string | null): string => {
  if (!path) return SITE + '/datasets';
  return path.startsWith('http') ? path : SITE + (path.startsWith('/') ? path : '/' + path);
};

export const CERT_NAMES: Record<string, string> = {
  cert_issuer: "Certificate issuers",
  monitoring: 'The whole index',
  newly_detected: 'Newly detected',
  security: 'Security slices',
  tld: 'Whole TLDs',
};
