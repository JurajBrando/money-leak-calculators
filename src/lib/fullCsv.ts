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
  // The picker is refused outright in some contexts (NotAllowedError /
  // SecurityError: no user activation, embedded or automated browsers).
  // Only AbortError means the user cancelled; every other picker failure
  // falls back to a normal Blob download below instead of losing the export.
  let writer: Awaited<ReturnType<Awaited<ReturnType<SavePicker>>['createWritable']>> | undefined;
  if (picker) {
    try {
      const handle = await picker.call(window, { suggestedName: name });
      writer = await handle.createWritable();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false;
      writer = undefined;
    }
  }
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
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }
    if (page) trackTool('csv_downloaded', page);
    return true;
  } catch (error) {
    await writer?.abort().catch(() => undefined);
    throw error;
  }
}
