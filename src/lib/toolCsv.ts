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

// Keep spreadsheet programs from interpreting imported labels or evidence as formulas.
export function downloadToolCsv(name: string, header: string[], rows: string[][]) {
  const safe = (value: string) => /^[\s]*[=+@-]|^[\t\r\n]/.test(value) && !/^-?\d+(?:\.\d+)?$/.test(value)
    ? "'" + value : value;
  downloadCsv(name, header.map(safe), rows.map((row) => row.map(safe)));
}
