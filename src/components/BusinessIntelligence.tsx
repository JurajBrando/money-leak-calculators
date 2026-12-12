import { trackTool } from '@/lib/toolAnalytics';
import PrintReport from '@/components/PrintReport';
import ReportCsv from '@/components/ReportCsv';
import { useState } from 'react';
import type { ToolDef } from '@/lib/tools';
import { table,csv,jsonRows,normalizeName,matchCompanies,lookupGLEIF,ownership,contracts,funding,dns,freshness } from '@/lib/businessIntelligence';
import type { Row } from '@/lib/businessIntelligence';

const today=()=>new Date().toISOString().slice(0,10);
const previous=()=>new Date(Date.now()-30*86400000).toISOString().slice(0,10);
const field='w-full rounded border border-slate-300 bg-white p-2 text-sm';
const examples:Record<string,string>={gleif:'Microsoft',ownership:'',government:'software',funding:'AI',dns:'example.com',freshness:'https://github.com/alltheplaces/alltheplaces\nhttps://huggingface.co/datasets/cleanyield/weekly-tech-hiring-index',enrichment:'company,domain\nExample Ltd,example.com',matching:'company,domain\nExample Ltd,example.com',normalize:'company\nExample Ltd\nExample GmbH',crm:'company,domain,country\nExample Ltd,example.com,GB',conversion:'[{"company":"Example","country":"GB"}]',opportunities:'company,signal,date,source\nExample,New funding,'+today()+',https://example.com'};
const videoHooks: Record<string, string> = {
  "gleif": "Which legal entity are you really dealing with?",
  "ownership": "Who owns the company you want to pitch?",
  "government": "Which suppliers just won public contracts?",
  "funding": "Which companies just filed offering notices?",
  "dns": "What does this domain publish in DNS?",
  "freshness": "How old is the data behind your list?",
  "enrichment": "Which accounts can you fill in from your second list?",
  "matching": "Where do your two company lists overlap?",
  "normalize": "How many ways does one business name appear?",
  "crm": "Will these records fit your CRM import?",
  "conversion": "Need spreadsheet rows in a different format?",
  "opportunities": "Which buying signals landed in your date range?"
};

export default function BusinessIntelligence({tool}:{tool:ToolDef}){
 const mode=tool.id.replace('tool-','');
 const local=['enrichment','matching','normalize','crm','conversion','opportunities'].includes(mode);
 const dual=['enrichment','matching'].includes(mode);
 const [input,setInput]=useState(examples[mode]??'');
 const [reference,setReference]=useState('company,industry\nExample,Software');
 const [key,setKey]=useState('company');
 const [otherKey,setOtherKey]=useState('company');
 const [start,setStart]=useState(previous());
 const [end,setEnd]=useState(today());
 const [query,setQuery]=useState('');
 const [format,setFormat]=useState('json-to-csv');
 const [mapping,setMapping]=useState('company,domain,country');
 const [rows,setRows]=useState<Row[]>([]);
 const [output,setOutput]=useState<string|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [ran,setRan]=useState(false);
 const headers=[...new Set(rows.flatMap(r=>Object.keys(r)))];
 function clear(){setRows([]);setOutput(null);setError('');setRan(false);}
 async function load(file:File|undefined,setter:(s:string)=>void){if(!file)return;clear();if(file.size>5*1024*1024){setError('Maximum file size is 5 MB.');return;}try{setter(await file.text());}catch{setError('Cannot read file.');}}
 async function run(){
  clear();setBusy(true);
  try{
   if(input.length+reference.length>10*1024*1024)throw Error('Input too large.');
   if((mode==='government'||mode==='opportunities')&&(!start||!end||start>end))throw Error('Choose a valid date range.');
   if(mode==='funding'&&!start)throw Error('Choose a start date.');
   let result:Row[]=[];
   switch(mode){
    case 'gleif': if(!input.trim())throw Error('Enter a legal name or LEI.');result=await lookupGLEIF(input.trim());break;
    case 'ownership':result=await ownership(input.trim().toUpperCase());break;
    case 'government':result=await contracts(input.trim(),start,end);break;
    case 'funding':result=await funding(input.trim(),start);break;
    case 'dns':result=await dns(input);break;
    case 'freshness':result=await freshness(input);break;
    case 'enrichment':case 'matching':result=matchCompanies(table(input),table(reference),key,otherKey);break;
    case 'normalize':{const data=table(input);if(data.length&&!(key in data[0]))throw Error('Column not found.');result=data.map(r=>({...r,normalized_company_name:normalizeName(r[key]??'')}));break;}
    case 'crm':{const cols=mapping.split(',').map(s=>s.trim());if(cols.length!==3||cols.some(s=>!s))throw Error('Enter three source column names.');const data=table(input);if(data.length&&cols.some(c=>!(c in data[0])))throw Error('Mapping column not found.');result=data.map(r=>({'Company Name':r[cols[0]],'Website':r[cols[1]],'Country':r[cols[2]]}));break;}
    case 'conversion':if(format==='json-to-csv')result=jsonRows(input);else{result=table(input);setOutput(format==='csv-to-json'?JSON.stringify(result,null,2):result.map(r=>JSON.stringify(r)).join('\n'));}break;
    case 'opportunities':{const data=table(input);if(data.length&&['company','signal','date'].some(k=>!(k in data[0])))throw Error('Required columns: company, signal, date.');const q=query.trim().toLowerCase();result=data.filter(r=>r.date>=start&&r.date<=end&&Object.values(r).join(' ').toLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date));break;}
    default:throw Error('Unknown tool.');
   }
   setRows(result);setRan(true);
  }catch(e){setError(e instanceof Error?e.message:'Request failed.');}finally{setBusy(false);}
 }
 function download(){const ext=output===null?'csv':format==='csv-to-json'?'json':'jsonl';const u=URL.createObjectURL(new Blob([output??csv(rows)],{type:ext==='csv'?'text/csv':'application/json'}));const a=document.createElement('a');a.href=u;a.download=mode+'.'+ext;a.click();if(ext==='csv')trackTool('csv_downloaded');setTimeout(()=>URL.revokeObjectURL(u),1000);}
 const note:Record<string,string>={gleif:'First 25 results. LEI coverage is not a complete company registry.',ownership:'Reported accounting-consolidating parents only; not beneficial ownership. Missing links do not prove independence.',government:'First 50 US federal awards. Not open tenders. If browser access fails, use the official search.',funding:'Recent Hacker News search results are discovery leads, not verified startup funding events. Verify the announcement or SEC filing.',dns:'Public DNS observations do not establish mailbox deliverability. TXT includes SPF where published; DKIM requires a known selector.',freshness:'On-demand metadata checks only, not a background monitor. A repository update is not proof of a data refresh.',enrichment:'Local enrichment against your reference file; ambiguous matches are not automatically joined.',matching:'Exact normalized names first, then one close spelling (labelled fuzzy name). Ambiguous rows are not joined. Same-name companies may still be different entities, so review matches.',normalize:'Preserves original fields; normalized names are not legal identifiers.',crm:'Generic three-field company export; map remaining fields in your CRM.',conversion:'CSV values become strings; nested JSON objects become JSON strings in CSV.',opportunities:'Upload dated signals (company, signal, date, optional source). Sorted newest first; not a live aggregated feed.'};
 return <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
  <h2 className="text-2xl font-semibold">{tool.title}</h2><p className="text-slate-600">{tool.intro}</p>
  <p className="text-sm text-slate-600">{note[mode]}</p>
  <fieldset disabled={busy} className="space-y-3">
  {mode==='conversion'&&<label className="block">Conversion<select className={field} value={format} onChange={e=>{setFormat(e.target.value);clear();}}><option value="json-to-csv">JSON or JSONL to CSV</option><option value="csv-to-json">CSV to JSON</option><option value="csv-to-jsonl">CSV to JSONL</option></select></label>}
  <label className="block">{local?'Input data':'Search term, LEI, domain or source URL'}{local&&<input className="block text-sm" type="file" accept=".csv,.json,.jsonl" onChange={e=>void load(e.target.files?.[0],setInput)}/>}<textarea className={field} rows={local||mode==='freshness'?6:2} value={input} onChange={e=>{setInput(e.target.value);clear();}}/></label>
  {dual&&<label className="block">Reference CSV<input className="block text-sm" type="file" accept=".csv" onChange={e=>void load(e.target.files?.[0],setReference)}/><textarea className={field} rows={5} value={reference} onChange={e=>{setReference(e.target.value);clear();}}/></label>}
  {(dual||mode==='normalize')&&<label className="block">Company column<input className={field} value={key} onChange={e=>{setKey(e.target.value);clear();}}/></label>}
  {dual&&<label className="block">Reference company column<input className={field} value={otherKey} onChange={e=>{setOtherKey(e.target.value);clear();}}/></label>}
  {mode==='crm'&&<label className="block">Source headers for company, website, country (comma separated)<input className={field} value={mapping} onChange={e=>{setMapping(e.target.value);clear();}}/></label>}
  {['government','funding','opportunities'].includes(mode)&&<label className="block">From<input type="date" className={field} value={start} onChange={e=>{setStart(e.target.value);clear();}}/></label>}
  {['government','opportunities'].includes(mode)&&<label className="block">To<input type="date" className={field} value={end} onChange={e=>{setEnd(e.target.value);clear();}}/></label>}
  {mode==='opportunities'&&<label className="block">Filter signals<input className={field} value={query} onChange={e=>{setQuery(e.target.value);clear();}}/></label>}
  <button className="rounded bg-teal-800 px-4 py-2 text-white disabled:opacity-50" onClick={()=>void run()}>{busy?'Working…':'Run tool'}</button>
  </fieldset>
  {mode==='government'&&<p><a className="text-teal-800 underline" href="https://www.usaspending.gov/search" target="_blank" rel="noreferrer">Official USAspending search</a></p>}
  {mode==='funding'&&<p><a className="text-teal-800 underline" href="https://www.sec.gov/edgar/search/" target="_blank" rel="noreferrer">Verify US offering filings in EDGAR</a></p>}
  {error&&<p role="alert" className="text-red-700">{error} {!local&&'The public endpoint may be unavailable, rate limited, or block browser requests.'}</p>}
  {ran&&<><p role="status">{rows.length} results</p><button disabled={!rows.length} className="rounded border border-teal-800 px-4 py-2 disabled:opacity-50" onClick={download}>Download {output===null?'CSV':format==='csv-to-json'?'JSON':'JSONL'}</button>{output!==null ? <div className="inline-block ml-2"><ReportCsv promo={[videoHooks[mode], rows.length.toLocaleString() + ' rows in this export.']} name={mode+'-report'} title={tool.title} header={headers} rows={rows.map(row=>headers.map(key=>row[key]??''))} /></div> : <PrintReport promo={[videoHooks[mode], rows.length.toLocaleString() + ' rows in this export.']} title={tool.title} header={headers} rows={rows.map(row=>headers.map(key=>row[key]??''))} summary={rows.length+' results'} />}<div className="overflow-auto"><table className="w-full text-left text-sm"><thead><tr>{headers.map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{rows.slice(0,30).map((r,i)=><tr key={i}>{headers.map(h=><td key={h} className="border-t p-2 break-all">{r[h]??''}</td>)}</tr>)}</tbody></table></div><p className="text-xs text-slate-500">Preview up to 30 rows; export includes all returned results.</p></>}
 </section>;
}
