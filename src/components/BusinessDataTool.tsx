import { useState } from 'react';
import { parseCsv } from '@/lib/datasets';
import type { ToolDef } from '@/lib/tools';

type Mode = 'dedupe' | 'exclude' | 'changes' | 'domains' | 'merge' | 'join' | 'profile';
const normalize = (s: string) => s.trim().toLowerCase();
const needsSecond = (mode: Mode) => ['exclude', 'changes', 'merge', 'join'].includes(mode);
const needsKey = (mode: Mode) => !['merge', 'profile'].includes(mode);
function domain(value: string) {
  try {
    const s = value.trim();
    const u = new URL(s.includes('://') ? s : 'https://' + (s.includes('@') ? s.split('@').pop() : s));
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return '';
    return u.hostname.replace(/^www\./, '').toLowerCase();
  } catch { return ''; }
}
function csv(rows: string[][]) {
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
export default function BusinessDataTool({tool}: {tool: ToolDef}) {
  const [mode,setMode] = useState<Mode>('dedupe');
  const [a,setA] = useState('company,domain\nExample,example.com\nExample duplicate,example.com');
  const [b,setB] = useState('domain\nexample.com');
  const [key,setKey] = useState('domain');
  const [output,setOutput] = useState<string[][]>([]);
  const [error,setError] = useState('');
  function reset() { setError(''); setOutput([]); }
  async function load(file: File | undefined, setter: (s:string)=>void) {
    if (!file) return;
    reset();
    if (file.size > 5 * 1024 * 1024) { setError('Use a CSV smaller than 5 MB.'); return; }
    try { setter(await file.text()); reset(); } catch { setError('Could not read the file.'); }
  }
  function run() {
    reset();
    try { setOutput(processBusinessData(mode,a,b,key)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Processing failed.'); }
  }
  function download() {
    const url=URL.createObjectURL(new Blob(['\ufeff',csv(output)],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a'); link.href=url; link.download='business-'+mode+'.csv'; link.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const field='w-full rounded border border-slate-300 bg-white p-2 text-sm';
  return <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <h2 className="text-2xl font-semibold text-slate-900">{tool.title}</h2><p className="text-slate-600">{tool.intro}</p>
    <label className="block">Operation<select className={field} value={mode} onChange={e=>{setMode(e.target.value as Mode);reset();}}><option value="dedupe">Deduplicate by column</option><option value="exclude">Exclude keys from second file</option><option value="changes">Compare current and previous snapshots</option><option value="domains">Extract unique hostnames</option><option value="merge">Append CSV files by column name</option><option value="join">Left join by key</option><option value="profile">Profile column completeness</option></select></label>
    {needsKey(mode)&&<label className="block">Key column (exact header)<input className={field} value={key} onChange={e=>{setKey(e.target.value);reset();}}/></label>}
    <label className="block">Current CSV (paste or open file)<input className="block text-sm" type="file" accept=".csv,text/csv" onChange={e=>void load(e.target.files?.[0],setA)}/><textarea className={field} rows={6} value={a} onChange={e=>{setA(e.target.value);reset();}}/></label>
    {needsSecond(mode)&&<label className="block">Second CSV (previous version for comparison)<input className="block text-sm" type="file" accept=".csv,text/csv" onChange={e=>void load(e.target.files?.[0],setB)}/><textarea className={field} rows={6} value={b} onChange={e=>{setB(e.target.value);reset();}}/></label>}
    <p className="text-xs text-slate-500">Key matching ignores case and surrounding spaces. Deduplication keeps the first matching row and retains blank keys. Left join uses the first match in the second file. Comparison requires unique nonblank keys.</p>
    <button className="rounded bg-teal-800 px-4 py-2 text-white" onClick={run}>Process CSV</button>
    {error&&<p role="alert" className="text-red-700">{error}</p>}
    {output.length>0&&<><p role="status">{output.length-1} output rows</p><button className="rounded border border-teal-800 px-4 py-2 text-teal-900" onClick={download}>Download CSV</button><div className="overflow-auto"><table className="w-full text-left text-sm"><thead><tr>{output[0].map((h,i)=><th className="p-2" key={i}>{h}</th>)}</tr></thead><tbody>{output.slice(1,21).map((r,i)=><tr key={i}>{r.map((v,j)=><td className="border-t p-2" key={j}>{v}</td>)}</tr>)}</tbody></table></div><p className="text-xs text-slate-500">Preview: first 20 rows. All output rows are included in the download. Files stay in this browser.</p></>}
  </section>;
}
