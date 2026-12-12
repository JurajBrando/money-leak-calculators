import { trackTool } from '@/lib/toolAnalytics';
import PrintReport from '@/components/PrintReport';
import { useState } from 'react';
import { processBusinessData, needsSecond, needsKey, csv } from '@/lib/businessData';
import type { Mode } from '@/lib/businessData';
import type { ToolDef } from '@/lib/tools';

const videoHooks: Record<string, string> = {
  "dedupe": "How many records survive after duplicates are removed?",
  "exclude": "Which contacts remain after exclusions?",
  "changes": "What changed between your two exports?",
  "domains": "How many distinct domains are in your list?",
  "merge": "What does the combined list look like?",
  "join": "Which details can your second file fill in?",
  "profile": "Where are the gaps in your spreadsheet?"
};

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
    const link=document.createElement('a'); link.href=url; link.download='business-'+mode+'.csv'; link.click(); trackTool('csv_downloaded'); setTimeout(()=>URL.revokeObjectURL(url),1000);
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
    {output.length>0&&<><p role="status">{output.length-1} output rows</p><button className="rounded border border-teal-800 px-4 py-2 text-teal-900" onClick={download}>Download CSV</button><PrintReport promo={[videoHooks[mode], (output.length - 1).toLocaleString() + ' rows in this export.']} title={tool.title} header={output[0]} rows={output.slice(1)} summary={String(output.length-1)+' output rows'} /><div className="overflow-auto"><table className="w-full text-left text-sm"><thead><tr>{output[0].map((h,i)=><th className="p-2" key={i}>{h}</th>)}</tr></thead><tbody>{output.slice(1,21).map((r,i)=><tr key={i}>{r.map((v,j)=><td className="border-t p-2" key={j}>{v}</td>)}</tr>)}</tbody></table></div><p className="text-xs text-slate-500">Preview: first 20 rows. All output rows are included in the download. Files stay in this browser.</p></>}
  </section>;
}
