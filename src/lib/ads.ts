/* Google Ads Transparency Report, mirrored to Hugging Face as gzip CSV: two
   parts per week plus a monthly roll-up. The mirror is public, so the browser
   can list the files and link straight at the download. */

export const ADS_DATASET = 'najeh-halawani/google-ads-transparency';
export const ADS_PAGE = 'https://huggingface.co/datasets/' + ADS_DATASET;

const TREE = 'https://huggingface.co/api/datasets/' + ADS_DATASET + '/tree/main/';
const FILE = ADS_PAGE + '/resolve/main/';

export type AdsKind = 'weekly' | 'monthly';

export interface AdsFile {
  name: string;
  path: string;
  size: number;
  part: number;
}

export interface AdsPeriod {
  key: string;
  label: string;
  updated: string;
  size: number;
  files: AdsFile[];
}

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

const WEEKLY = /Report_([A-Za-z]+)_Week_(\d+)_Aggregation_part(\d+)\.csv\.gz$/i;
const MONTHLY = /Report_([A-Za-z]+)_Aggregation_part(\d+)\.csv\.gz$/i;

interface TreeRow {
  type?: string;
  path?: string;
  size?: number;
  lastCommit?: { date?: string };
}

const title = (month: string): string => month.charAt(0).toUpperCase() + month.slice(1);

export const adsFileUrl = (path: string): string =>
  FILE + path.split('/').map((part) => encodeURIComponent(part)).join('/');

export async function listAds(kind: AdsKind): Promise<AdsPeriod[]> {
  const response = await fetch(TREE + 'data/' + kind + '?expand=true&limit=100', {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error('Hugging Face answered ' + response.status + '.');
  const rows = (await response.json()) as TreeRow[];
  const pattern = kind === 'weekly' ? WEEKLY : MONTHLY;
  const groups = new Map<string, AdsPeriod>();

  for (const row of rows) {
    if (row.type !== 'file' || !row.path) continue;
    const name = row.path.split('/').pop() ?? '';
    const match = pattern.exec(name);
    if (!match) continue;
    const month = match[1].toLowerCase();
    if (!MONTHS.includes(month)) continue;
    const week = kind === 'weekly' ? Number(match[2]) : 0;
    const part = Number(kind === 'weekly' ? match[3] : match[2]);
    const key = kind + '-' + month + '-' + week;
    const period = groups.get(key) ?? {
      key,
      label: title(month) + (kind === 'weekly' ? ' \u00b7 week ' + week : ''),
      updated: '',
      size: 0,
      files: [],
    };
    period.files.push({ name, path: row.path, size: Number(row.size ?? 0), part });
    period.size += Number(row.size ?? 0);
    const date = row.lastCommit?.date ?? '';
    if (date > period.updated) period.updated = date;
    groups.set(key, period);
  }

  const list = [...groups.values()];
  for (const period of list) period.files.sort((a, b) => a.part - b.part);
  return list.sort((a, b) => (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0));
}
