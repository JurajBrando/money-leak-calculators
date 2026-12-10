import { downloadCsv } from './docread';
import type { Csv } from './datasets';

export async function readToolCsv(file: File): Promise<Csv> {
  const { default: Papa } = await import('papaparse');
  return new Promise((resolve, reject) => {
    Papa.parse<string[]>(file, {
      worker: Papa.WORKERS_SUPPORTED,
      skipEmptyLines: 'greedy',
      complete: ({ data, errors }) => {
        const [header, ...rows] = data;
        if (!header?.some((name) => name.trim())) return reject(new Error('The CSV needs a header row.'));
        if (errors.some((error) => error.type === 'Quotes')) return reject(new Error('Check the CSV for an unclosed quoted field.'));
        resolve({ header: header.map((name) => name.trim()), rows });
      },
      error: reject,
    });
  });
}

export function downloadToolCsv(name: string, header: string[], rows: string[][]) {
  downloadCsv(name, header, rows);
}
