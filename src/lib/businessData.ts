import { parseCsv } from '@/lib/datasets';

export type Mode = 'dedupe' | 'exclude' | 'changes' | 'domains' | 'merge' | 'join' | 'profile';
const normalize = (s: string) => s.trim().toLowerCase();
export const needsSecond = (mode: Mode) => ['exclude', 'changes', 'merge', 'join'].includes(mode);
export const needsKey = (mode: Mode) => !['merge', 'profile'].includes(mode);
function domain(value: string) {
  try {
    const s = value.trim();
    const u = new URL(s.includes('://') ? s : 'https://' + (s.includes('@') ? s.split('@').pop() : s));
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return '';
    return u.hostname.replace(/^www\./, '').toLowerCase();
  } catch { return ''; }
}
export function csv(rows: string[][]) {
  return rows.map(row => row.map(value => {
    const safe = /^[\s]*[=+\-@\t\r]/.test(value) ? "'" + value : value;
    return '"' + safe.replace(/"/g, '""') + '"';
  }).join(',')).join('\r\n');
}
function read(text: string) {
  const result = parseCsv(text);
  if (!result.header.length || result.header.some(h => !h) || new Set(result.header).size !== result.header.length) throw Error('CSV needs unique, nonempty column headers.');
  if (result.rows.some(row => row.length !== result.header.length)) throw Error('Every row must have the same number of columns as the header.');
  return result;
}
export function processBusinessData(mode: Mode, a: string, b: string, key: string): string[][] {
  if (a.length + (needsSecond(mode) ? b.length : 0) > 10 * 1024 * 1024) throw Error('Input is too large for this browser tool.');
  const first = read(a);
  const second = needsSecond(mode) ? read(b) : { header: [], rows: [] };
  const i = first.header.indexOf(key.trim()), j = second.header.indexOf(key.trim());
  if (needsKey(mode) && i < 0) throw Error('The key column must exist in the first CSV.');
  if (needsSecond(mode) && needsKey(mode) && j < 0) throw Error('The key column must also exist in the second CSV.');
  const keyOf = (row: string[], index: number) => normalize(row[index] ?? '');
  const index = (rows: string[][], col: number) => {
    const map = new Map<string,string[]>();
    for (const row of rows) { const k = keyOf(row,col); if (k && !map.has(k)) map.set(k,row); }
    return map;
  };
  if (mode === 'profile') return [['column','rows','nonempty','empty','distinct nonempty'], ...first.header.map((h,col) => {
    const values = first.rows.map(row => row[col].trim()).filter(Boolean);
    return [h,String(first.rows.length),String(values.length),String(first.rows.length-values.length),String(new Set(values).size)];
  })];
  if (mode === 'domains') return [['domain'], ...Array.from(new Set(first.rows.map(row=>domain(row[i])).filter(Boolean)), d=>[d])];
  if (mode === 'merge') {
    const headers = Array.from(new Set([...first.header,...second.header]));
    const align = (data: typeof first) => data.rows.map(row => headers.map(h => row[data.header.indexOf(h)] ?? ''));
    return [headers,...align(first),...align(second)];
  }
  const left = index(first.rows,i), right = index(second.rows,j);
  if (mode === 'dedupe') return [first.header,...left.values(),...first.rows.filter(row=>!keyOf(row,i))];
  if (mode === 'exclude') return [first.header,...first.rows.filter(row=>!right.has(keyOf(row,i)))];
  if (mode === 'join') {
    const extra = second.header.filter((_,col)=>col!==j);
    const used = new Set(first.header);
    const labels = extra.map(h=>{let label=h;while(used.has(label))label+=' (right)';used.add(label);return label;});
    return [[...first.header,...labels],...first.rows.map(row=>[...row,...extra.map(h=>right.get(keyOf(row,i))?.[second.header.indexOf(h)]??'')])];
  }
  if (left.size !== first.rows.length || right.size !== second.rows.length) throw Error('Snapshot comparison requires unique, nonblank keys in both files.');
  const shared = Array.from(new Set([...first.header,...second.header])).filter(h=>h!==key.trim());
  return [['key','change'], ...Array.from(left).flatMap(([k,row])=>{
    const old=right.get(k);
    if (!old) return [[k,'added']];
    return shared.some(h=>(row[first.header.indexOf(h)]??'')!==(old[second.header.indexOf(h)]??'')) ? [[k,'modified']] : [];
  }), ...Array.from(right.keys()).filter(k=>!left.has(k)).map(k=>[k,'removed'])];
}
