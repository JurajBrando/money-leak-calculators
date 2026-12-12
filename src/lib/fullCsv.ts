import { analyticsPage, trackTool } from './toolAnalytics';
import { toCsv } from './docread';

type SavePicker = (options: { suggestedName: string }) => Promise<{
  createWritable(): Promise<{ write(data: string): Promise<void>; close(): Promise<void>; abort(): Promise<void> }>;
}>;

/** Write batches to disk where supported, with a Blob download fallback. */
export async function exportCsv(
  name: string,
  columns: string[],
  collect: (append: (rows: string[][]) => Promise<void>) => Promise<void>,
): Promise<boolean> {
  const page = analyticsPage();
  const picker = (window as Window & { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
  const handle = await picker?.call(window, { suggestedName: name }).catch((error: unknown) => {
    if (error instanceof DOMException && ['AbortError', 'SecurityError'].includes(error.name)) return error;
    throw error;
  });
  if (handle instanceof DOMException && handle.name === 'AbortError') return false;
  const writer = handle instanceof DOMException ? undefined : await handle?.createWritable();
  const parts: string[] = [];
  const write = async (data: string) => {
    if (writer) await writer.write(data);
    else parts.push(data);
  };
  try {
    await write(toCsv(columns, []));
    await collect(async (rows) => {
      if (rows.length) await write(toCsv([], rows).slice(3));
    });
    if (writer) {
      await writer.close();
    } else {
      const url = URL.createObjectURL(new Blob(parts, { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    if (page) trackTool('csv_downloaded', page);
    return true;
  } catch (error) {
    await writer?.abort().catch(() => undefined);
    throw error;
  }
}
