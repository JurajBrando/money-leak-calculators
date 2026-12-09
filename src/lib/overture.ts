/* Reads the public Overture release bucket from the browser and hands back the
   parquet file names, so a click downloads a file instead of the XML listing. */

export const BUCKET = 'https://overturemaps-us-west-2.s3.amazonaws.com/';
export const FALLBACK_RELEASE = '2026-11-18.0';

export interface OvertureTheme {
  id: string;
  label: string;
  path: string;
  stac: string;
  blurb: string;
}

export const THEMES: OvertureTheme[] = [
  {
    id: 'places',
    label: 'Places',
    path: 'theme=places/type=place/',
    stac: 'places/place',
    blurb: 'Businesses and points of interest',
  },
  {
    id: 'buildings',
    label: 'Buildings',
    path: 'theme=buildings/type=building/',
    stac: 'buildings/building',
    blurb: 'Building footprints',
  },
  {
    id: 'transportation',
    label: 'Roads',
    path: 'theme=transportation/type=segment/',
    stac: 'transportation/segment',
    blurb: 'Road segments',
  },
  {
    id: 'addresses',
    label: 'Addresses',
    path: 'theme=addresses/type=address/',
    stac: 'addresses/address',
    blurb: 'Street addresses',
  },
  {
    id: 'divisions',
    label: 'Divisions',
    path: 'theme=divisions/type=division/',
    stac: 'divisions/division',
    blurb: 'Administrative areas',
  },
  { id: 'base', label: 'Land', path: 'theme=base/type=land/', stac: 'base/land', blurb: 'Land and water' },
];

export interface OvertureFile {
  key: string;
  name: string;
  size: number;
}

export const fileUrl = (key: string): string =>
  BUCKET + key.split('/').map((part) => encodeURIComponent(part).replace(/%3D/gi, '=')).join('/');

export const shortName = (name: string): string => {
  const part = name.match(/^part-(\d+)/);
  const tail = name.match(/\.(zstd\.)?parquet$/);
  return (part ? 'part-' + part[1] : name) + (tail ? tail[0] : '');
};

export { humanSize } from '@/lib/format';

export async function latestRelease(): Promise<string> {
  try {
    const response = await fetch('https://stac.overturemaps.org/catalog.json');
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as { latest?: string };
    return data.latest && typeof data.latest === 'string' ? data.latest : FALLBACK_RELEASE;
  } catch {
    return FALLBACK_RELEASE;
  }
}

export async function listFiles(release: string, theme: OvertureTheme): Promise<OvertureFile[]> {
  const prefix = 'release/' + release + '/' + theme.path;
  const files: OvertureFile[] = [];
  let token: string | null = null;

  for (let page = 0; page < 20; page += 1) {
    const url =
      BUCKET +
      '?list-type=2&prefix=' +
      encodeURIComponent(prefix) +
      '&max-keys=1000' +
      (token ? '&continuation-token=' + encodeURIComponent(token) : '');
    const response = await fetch(url);
    if (!response.ok) throw new Error('The bucket answered ' + response.status + '.');
    const doc = new DOMParser().parseFromString(await response.text(), 'application/xml');
    const contents = Array.from(doc.getElementsByTagName('Contents'));
    for (const node of contents) {
      const key = node.getElementsByTagName('Key')[0]?.textContent ?? '';
      const size = Number(node.getElementsByTagName('Size')[0]?.textContent ?? 0);
      if (!key) continue;
      files.push({ key, name: key.split('/').pop() ?? key, size });
    }
    const next = doc.getElementsByTagName('NextContinuationToken')[0];
    token = next ? next.textContent : null;
    if (!token) break;
  }

  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export interface ReleaseStats {
  files: number;
  rows: number;
  bytes: number;
}

interface StacResponse {
  links?: { rel?: string; href: string }[];
  properties?: { num_rows?: number };
  assets?: { aws?: { 'file:size'?: number } };
}
const getJson = async (url: string): Promise<StacResponse> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(String(response.status));
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

/* Overture publishes one STAC item per parquet file, and each item carries the
   file's row count and size. Summing them gives the exact totals for whatever
   release is current, so the numbers on the page move with the monthly release. */
export async function themeStats(release: string, theme: OvertureTheme): Promise<ReleaseStats> {
  const collection = await getJson('https://stac.overturemaps.org/' + release + '/' + theme.stac + '/collection.json');
  const links: string[] = (collection?.links ?? [])
    .filter((link: { rel?: string }) => link?.rel === 'item')
    .map((link: { href: string }) => link.href);

  const items = await Promise.all(links.map((href) => getJson(href).catch(() => null)));
  let rows = 0;
  let bytes = 0;
  let files = 0;
  for (const item of items) {
    if (!item) continue;
    files += 1;
    rows += Number(item?.properties?.num_rows ?? 0);
    bytes += Number(item?.assets?.aws?.['file:size'] ?? 0);
  }
  if (!files || !rows) throw new Error('The release index has no counts.');
  return { files, rows, bytes };
}
