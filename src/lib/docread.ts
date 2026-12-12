import { trackTool } from './toolAnalytics';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import * as Tesseract from 'tesseract.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface Word {
  text: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface Table {
  title: string;
  columns: string[];
  rows: string[][];
}

export const MAX_PAGES = 3;
const MAX_IMAGE_SIDE = 2000;
const MAX_CELLS = 10;

const escapeCell = (value: string): string => {
  const startsWithFormula = /^\s*[=+@-]|^[\t\r\n]/.test(value) && !/^-?\d+(?:\.\d+)?$/.test(value);
  const cell = startsWithFormula ? "'" + value : value;
  return /[",\n\r]/.test(cell) ? '"' + cell.replace(/"/g, '""') + '"' : cell;
};

export function toCsv(columns: string[], rows: string[][]): string {
  const lines = [columns.map(escapeCell).join(',')];
  for (const row of rows) lines.push(row.map(escapeCell).join(','));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

export function downloadCsv(name: string, columns: string[], rows: string[][]): void {
  const blob = new Blob([toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  trackTool('csv_downloaded');
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- lines -> table ---------- */

const columnGap = (gaps: number[], pageWidth: number): number => {
  const floor = Math.max(9, pageWidth * 0.008);
  if (!gaps.length) return floor;

  const sorted = [...gaps].sort((a, b) => a - b);
  let splitAt = -1;
  let widest = 0;
  for (let i = 1; i < sorted.length; i += 1) {
    const ratio = sorted[i] / Math.max(1, sorted[i - 1]);
    if (ratio > widest) {
      widest = ratio;
      splitAt = i;
    }
  }

  if (splitAt > 0 && widest >= 2.2) {
    return Math.max(floor, Math.sqrt(sorted[splitAt - 1] * sorted[splitAt]));
  }

  const median = sorted[Math.floor(sorted.length / 2)];
  return Math.max(floor, median * 1.6);
};

export function buildTable(words: Word[], pageWidth: number, title = 'What was read'): Table {
  const clean = words.filter((w) => w.text.trim().length > 0);
  if (!clean.length) {
    return { title: 'Nothing readable', columns: ['Line'], rows: [] };
  }

  const sorted = [...clean].sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
  const lines: Word[][] = [];

  for (const word of sorted) {
    const height = Math.max(1, word.y1 - word.y0);
    const center = (word.y0 + word.y1) / 2;
    let placed = false;
    for (let i = lines.length - 1; i >= 0 && i >= lines.length - 4; i -= 1) {
      const line = lines[i];
      let top = Infinity;
      let bottom = -Infinity;
      for (const w of line) {
        if (w.y0 < top) top = w.y0;
        if (w.y1 > bottom) bottom = w.y1;
      }
      const lineHeight = Math.max(1, bottom - top);
      const ratio = Math.min(height, lineHeight) / Math.max(height, lineHeight);
      if (center > top - height * 0.35 && center < bottom + height * 0.35 && ratio > 0.45) {
        line.push(word);
        placed = true;
        break;
      }
    }
    if (!placed) lines.push([word]);
  }

  const gaps: number[] = [];
  for (const line of lines) {
    const row = [...line].sort((a, b) => a.x0 - b.x0);
    for (let i = 1; i < row.length; i += 1) {
      const space = row[i].x0 - row[i - 1].x1;
      if (space > 0) gaps.push(space);
    }
  }

  const gap = columnGap(gaps, pageWidth);

  const rowCells = lines.map((line) => {
    const row = [...line].sort((a, b) => a.x0 - b.x0);
    const cells: string[] = [];
    const starts: number[] = [];
    let current = row[0].text.trim();
    let startX = row[0].x0;
    let right = row[0].x1;
    for (let i = 1; i < row.length; i += 1) {
      const word = row[i];
      if (word.x0 - right > gap) {
        cells.push(current);
        starts.push(startX);
        current = word.text.trim();
        startX = word.x0;
      } else {
        current += ' ' + word.text.trim();
      }
      right = word.x1;
    }
    cells.push(current);
    starts.push(startX);
    return { cells, starts };
  });

  const width = rowCells.reduce((n, r) => Math.max(n, r.cells.length), 1);

  if (width === 1) {
    return {
      title,
      columns: ['Line'],
      rows: rowCells.map((r) => [r.cells.join(' ').replace(/\s+/g, ' ').trim()]),
    };
  }

  const columns = Math.min(width, MAX_CELLS);
  const isNumber = (cell: string) => /^[-+]?[\d.,%$\u20ac\u00a3]+$/.test(cell.trim());

  let headerAt = -1;
  for (let i = 0; i < Math.min(3, rowCells.length); i += 1) {
    const row = rowCells[i];
    if (row.cells.length === width && width >= 3 && !row.cells.some(isNumber)) {
      headerAt = i;
      break;
    }
  }
  if (headerAt < 0) headerAt = rowCells.findIndex((r) => r.cells.length === width && width >= 3);
  if (headerAt < 0) headerAt = 0;

  const header = rowCells[headerAt];
  const names = Array.from({ length: columns }, (_, i) => {
    const cell = (header.cells[i] ?? '').replace(/\s+/g, ' ').trim();
    return cell || 'Column ' + (i + 1);
  });

  const seen = new Set<string>();
  const unique = names.map((name) => {
    let next = name;
    let n = 2;
    while (seen.has(next)) {
      next = name + ' ' + n;
      n += 1;
    }
    seen.add(next);
    return next;
  });

  const anchors = header.starts.slice(0, columns);

  const rows = rowCells.slice(headerAt + 1).map((row) => {
    const cells = row.cells.slice(0, columns);
    if (cells.length === columns) {
      while (cells.length < columns) cells.push('');
      return cells;
    }

    const placed = new Array<string>(columns).fill('');
    const slots = row.starts.slice(0, columns).map((x) => {
      let best = 0;
      let bestGap = Infinity;
      for (let i = 0; i < anchors.length; i += 1) {
        const distance = Math.abs(anchors[i] - x);
        if (distance < bestGap) {
          bestGap = distance;
          best = i;
        }
      }
      return best;
    });

    if (new Set(slots).size === slots.length) {
      slots.forEach((slot, i) => {
        placed[slot] = cells[i];
      });
      return placed;
    }

    const fallback = cells.slice();
    while (fallback.length < columns) fallback.push('');
    return fallback;
  });

  return { title, columns: unique, rows };
}

/* ---------- pasted text ---------- */

export function textToTable(text: string, title = 'What was pasted'): Table {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  if (!lines.length) return { title, columns: ['Line'], rows: [] };

  const delimiter = lines.some((l) => l.includes('\t'))
    ? '\t'
    : lines.some((l) => l.includes(';'))
      ? ';'
      : lines.some((l) => l.includes(','))
        ? ','
        : null;

  const split = (line: string): string[] => {
    if (delimiter) return line.split(delimiter).map((c) => c.trim());
    const parts = line.split(/\s{2,}/).map((c) => c.trim()).filter(Boolean);
    return parts.length > 1 ? parts : [line.trim()];
  };

  const rows = lines.map(split);
  const width = rows.reduce((n, r) => Math.max(n, r.length), 1);

  if (width === 1) {
    return { title, columns: ['Line'], rows: rows.map((r) => [r[0]]) };
  }

  const header = rows[0].length === width ? rows[0] : null;
  const columns = header
    ? header.map((c, i) => c || 'Column ' + (i + 1))
    : Array.from({ length: width }, (_, i) => 'Column ' + (i + 1));
  const body = (header ? rows.slice(1) : rows).map((r) => {
    const out = r.slice(0, width);
    while (out.length < width) out.push('');
    return out;
  });

  return { title, columns, rows: body };
}

/* ---------- PDF ---------- */

const loadPdf = async (file: File) => {
  const data = new Uint8Array(await file.arrayBuffer());
  return pdfjsLib.getDocument({ data }).promise;
};

interface TextItem {
  str?: string;
  width?: number;
  height?: number;
  transform?: number[];
}

const pageWords = async (doc: pdfjsLib.PDFDocumentProxy, n: number) => {
  const page = await doc.getPage(n);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const items = content.items as TextItem[];
  const words: Word[] = [];

  for (const item of items) {
    const raw = (item.str ?? '').replace(/\s+/g, ' ').trim();
    if (!raw || !item.transform) continue;
    const transform = item.transform;
    const x = transform[4];
    const baseline = transform[5];
    const width = item.width ?? 0;
    const height = item.height ?? 10;
    const top = viewport.height - baseline - height;
    const parts = raw.split(' ');
    const unit = width / Math.max(1, raw.length);
    let cursor = 0;
    for (const part of parts) {
      if (!part) {
        cursor += 1;
        continue;
      }
      const start = raw.indexOf(part, cursor);
      words.push({
        text: part,
        x0: x + unit * start,
        x1: x + unit * (start + part.length),
        y0: top,
        y1: top + height,
      });
      cursor = start + part.length;
    }
  }

  return { words, width: viewport.width, chars: words.reduce((n, w) => n + w.text.length, 0) };
};

const pageToCanvas = async (doc: pdfjsLib.PDFDocumentProxy, n: number) => {
  const page = await doc.getPage(n);
  const base = page.getViewport({ scale: 1 });
  const scale = Math.min(3, Math.max(1.6, 1700 / base.width));
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  await page.render({ canvas, viewport }).promise;
  return canvas;
};

/* ---------- OCR ---------- */

let workerPromise: Promise<Tesseract.Worker> | null = null;
let progressSink: ((progress: number, label: string) => void) | null = null;

const worker = async (): Promise<Tesseract.Worker> => {
  if (!workerPromise) {
    workerPromise = Tesseract.createWorker('eng', 1, {
      logger: (message: { status?: string; progress?: number }) => {
        if (!progressSink) return;
        const label = message.status ? message.status.replace(/_/g, ' ') : 'reading';
        progressSink(message.progress ?? 0, label);
      },
    });
  }
  return workerPromise;
};

const parseTsv = (tsv: string): Word[] => {
  const words: Word[] = [];
  const rows = tsv.split('\n');
  for (let i = 1; i < rows.length; i += 1) {
    const cells = rows[i].split('\t');
    if (cells.length < 12) continue;
    if (cells[0] !== '5') continue;
    const text = cells.slice(11).join(' ').trim();
    if (!text) continue;
    const left = Number(cells[6]);
    const top = Number(cells[7]);
    const width = Number(cells[8]);
    const height = Number(cells[9]);
    if (!Number.isFinite(left) || !Number.isFinite(top)) continue;
    words.push({ text, x0: left, y0: top, x1: left + width, y1: top + height });
  }
  return words;
};

const shrinkImage = async (file: File): Promise<HTMLCanvasElement> => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The browser could not open this image.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
};

const ocr = async (
  source: HTMLCanvasElement,
  onProgress: (progress: number, label: string) => void,
): Promise<{ words: Word[]; width: number }> => {
  progressSink = onProgress;
  try {
    const instance = await worker();
    const result = await instance.recognize(source, {}, { text: true, tsv: true });
    const tsv = result.data.tsv ?? '';
    return { words: parseTsv(tsv), width: source.width };
  } finally {
    progressSink = null;
  }
};

export interface ReadResult {
  table: Table;
  note: string;
}

export async function readPage(
  file: File,
  onProgress: (progress: number, label: string) => void,
): Promise<ReadResult> {
  if (file.type === 'application/pdf') {
    const doc = await loadPdf(file);
    const pages = Math.min(doc.numPages, MAX_PAGES);
    const first = await pageWords(doc, 1);

    if (first.chars >= 60) {
      const words = [...first.words];
      let width = first.width;
      for (let i = 2; i <= pages; i += 1) {
        onProgress(i / (pages + 1), 'reading page ' + i);
        const more = await pageWords(doc, i);
        words.push(...more.words);
        width = Math.max(width, more.width);
      }
      return {
        table: buildTable(words, width),
        note: 'Read the text inside the PDF, so this is exact.',
      };
    }

    const words: Word[] = [];
    let width = 0;
    for (let i = 1; i <= pages; i += 1) {
      onProgress((i - 1) / pages, 'scanning page ' + i + ' of ' + pages);
      const canvas = await pageToCanvas(doc, i);
      const page = await ocr(canvas, (p, label) =>
        onProgress((i - 1 + p) / pages, label + ' (page ' + i + ')'),
      );
      words.push(...page.words);
      width = Math.max(width, page.width);
    }
    return {
      table: buildTable(words, width),
      note:
        'This PDF is a scan, so the words were read from the picture. Check the numbers before you use them.',
    };
  }

  onProgress(0.02, 'opening the image');
  const canvas = await shrinkImage(file);
  const result = await ocr(canvas, (p, label) => onProgress(0.05 + p * 0.95, label));
  return {
    table: buildTable(result.words, result.width),
    note: 'Read from the picture. Printed text comes out well; handwriting is a best guess.',
  };
}

export function resetReader(): void {
  if (workerPromise) {
    workerPromise.then((w) => w.terminate()).catch(() => undefined);
    workerPromise = null;
  }
}
