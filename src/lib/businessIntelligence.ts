import { parseCsv } from './datasets';

export type Row = Record<string,string>;
export function table(text: string): Row[] {
  const {header,rows}=parseCsv(text);
  if (!header.length || header.some(h=>!h) || new Set(header).size!==header.length || rows.some(r=>r.length!==header.length)) throw Error('Use a CSV with unique headers and consistent column counts.');
  return rows.map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]])));
}
export function normalizeName(s: string): string {
  return s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/&/g,' and ').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/(?:\s+(?:limited|ltd|incorporated|inc|llc|gmbh|corp|corporation|plc|s r o|sro|a s|ag|bv|sarl|sas))+$/u,'').trim();
}
export function csv(rows: Row[]): string {
  const headers=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  const quote=(s:string)=>'"'+(/^[\s]*[=+\-@]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';
  return [headers.map(quote).join(','),...rows.map(r=>headers.map(h=>quote(r[h]??'')).join(','))].join('\r\n');
}
export function jsonRows(text:string): Row[] {
  let data: unknown;
  try {data=JSON.parse(text);} catch {data=text.split(/\r?\n/).filter(s=>s.trim()).map(s=>JSON.parse(s));}
  const items=Array.isArray(data)?data:[data];
  return items.map(o=>{
    if (!o || typeof o!=='object' || Array.isArray(o)) throw Error('Expected JSON objects, not scalar values or arrays.');
    return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v==null?'':typeof v==='object'?JSON.stringify(v):String(v)]));
  });
}
export function matchCompanies(left:Row[],right:Row[],key:string,otherKey:string): Row[] {
  if (!key || !otherKey || (left.length && !(key in left[0])) || (right.length && !(otherKey in right[0]))) throw Error('Matching columns must exist.');
  const index=new Map<string,Row[]>();
  for (const r of right) {const k=normalizeName(r[otherKey]??'');if(k)index.set(k,[...(index.get(k)??[]),r]);}
  const used=new Set(left.flatMap(r=>Object.keys(r)));
  const unique=(s:string)=>{while(used.has(s))s='match_'+s;used.add(s);return s;};
  const status=unique('match_status'),count=unique('match_count');
  const fields=[...new Set(right.flatMap(r=>Object.keys(r)))].map(h=>[h,unique('reference_'+h)]);
  return left.map(r=>{const hits=index.get(normalizeName(r[key]??''))??[];return {...r,[status]:hits.length===1?'exact normalized name':hits.length?'ambiguous':'unmatched',[count]:String(hits.length),...Object.fromEntries(fields.map(([h,out])=>[out,hits.length===1?hits[0][h]??'':'']))};});
}
export async function request(url:string,init?:RequestInit):Promise<unknown>{
  const response=await fetch(url,{...init,signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('Source returned HTTP '+response.status);
  return response.json();
}
type Obj=Record<string,unknown>;
export const obj=(v:unknown):Obj=>v && typeof v==='object' && !Array.isArray(v)?v as Obj:{};
export const arr=(v:unknown):unknown[]=>Array.isArray(v)?v:[];
export const str=(v:unknown):string=>v==null?'':typeof v==='object'?JSON.stringify(v):String(v);
export function gleifRows(data:unknown):Row[]{
 return arr(obj(data).data).map(v=>{const item=obj(v),attributes=obj(item.attributes),entity=obj(attributes.entity),address=obj(entity.legalAddress),reg=obj(attributes.registration);return {lei:str(item.id),company:str(obj(entity.legalName).name),country:str(address.country),city:str(address.city),status:str(entity.status),registration_status:str(reg.status),source:'https://search.gleif.org/#/record/'+encodeURIComponent(str(item.id))};});
}
export async function lookupGLEIF(q:string):Promise<Row[]>{
 const p=new URLSearchParams({'page[size]':'25'});
 p.set(/^[A-Z0-9]{20}$/.test(q)?'filter[lei]':'filter[entity.legalName]',q);
 return gleifRows(await request('https://api.gleif.org/api/v1/lei-records?'+p));
}
export async function ownership(lei:string):Promise<Row[]>{
 if(!/^[A-Z0-9]{20}$/.test(lei))throw Error('Enter a 20-character LEI.');
 const base='https://api.gleif.org/api/v1/lei-records/'+lei;
 const data=obj(await request(base));
 const relationships=obj(obj(data.data).relationships);
 const result:Row[]=[];
 for(const type of ['direct-parent','ultimate-parent']){
   const links=obj(obj(relationships[type]).links);
   const related=typeof links.related==='string'?links.related:'';
   if(!related){result.push({relationship:type,status:'No parent link reported; not proof of no parent.'});continue;}
   const u=new URL(related,base);
   if(u.origin!=='https://api.gleif.org')throw Error('Unexpected parent URL.');
   try {const d=obj(await request(u.href));const items=Array.isArray(d.data)?d.data:d.data?[d.data]:[];if(!items.length)result.push({relationship:type,status:'No parent returned'});for(const row of gleifRows({data:items}))result.push({...row,relationship:type});}
   catch(e){result.push({relationship:type,status:e instanceof Error?e.message:'Lookup failed'});}
 }
 return result;
}
export async function contracts(q:string,start:string,end:string):Promise<Row[]>{
 const data=obj(await request('https://api.usaspending.gov/api/v2/search/spending_by_award/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({filters:{award_type_codes:['A','B','C','D'],time_period:[{start_date:start,end_date:end}],...(q?{keywords:[q]}:{})},fields:['Award ID','Recipient Name','Award Amount','Start Date','Awarding Agency','Description'],page:1,limit:50,sort:'Start Date',order:'desc',subawards:false})}));
 return arr(data.results).map(v=>Object.fromEntries(Object.entries(obj(v)).map(([k,x])=>[k,str(x)])));
}
export async function funding(q:string,start:string):Promise<Row[]>{
 const p=new URLSearchParams({query:q?'funding '+q:'startup funding',tags:'story',numericFilters:'created_at_i>'+Math.floor(Date.parse(start)/1000),hitsPerPage:'50'});
 const data=obj(await request('https://hn.algolia.com/api/v1/search_by_date?'+p));
 return arr(data.hits).map(v=>{const h=obj(v);return {title:str(h.title),published:str(h.created_at),source:str(h.url)||'https://news.ycombinator.com/item?id='+str(h.objectID),status:'Unverified news mention; not a confirmed funding round'};});
}
export async function dns(domain:string):Promise<Row[]>{
 const d=domain.trim().toLowerCase().replace(/\.$/,'');
 if(!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/.test(d))throw Error('Enter a hostname, without a URL path.');
 const output:Row[]=[];
 for(const [name,type] of [[d,'A'],[d,'AAAA'],[d,'MX'],[d,'NS'],[d,'TXT'],['_dmarc.'+d,'TXT']]){
  const p=new URLSearchParams({name,type});
  const data=obj(await request('https://dns.google/resolve?'+p));
  const records=arr(data.Answer);
  if(!records.length)output.push({name,type,status:'DNS status '+str(data.Status),value:''});
  for(const record of records){const r=obj(record);output.push({name,type,status:'DNS status '+str(data.Status),value:str(r.data),ttl:str(r.TTL)});}
 }
 return output;
}
export async function freshness(input:string):Promise<Row[]>{
 const lines=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(lines.length>20)throw Error('Check at most 20 repositories per run.');
 return Promise.all(lines.map(async (line): Promise<Row>=>{
  try{
   const u=new URL(line),parts=u.pathname.split('/').filter(Boolean);
   let endpoint:string,field:string;
   if(u.hostname==='github.com'&&parts.length>=2){endpoint='https://api.github.com/repos/'+parts.slice(0,2).map(encodeURIComponent).join('/');field='pushed_at';}
   else if(u.hostname==='huggingface.co'&&parts[0]==='datasets'&&parts.length>=3){endpoint='https://huggingface.co/api/datasets/'+parts.slice(1,3).map(encodeURIComponent).join('/');field='lastModified';}
   else throw Error('Use a GitHub repository or Hugging Face dataset URL.');
   const data=obj(await request(endpoint));const date=str(data[field]);const age=Math.floor((Date.now()-Date.parse(date))/86400000);
   return {source:line,metadata_updated:date,age_days:Number.isFinite(age)?String(age):'',status:Number.isFinite(age)?age<=30?'Metadata changed within 30 days':'Metadata older than 30 days':'Unknown date',checked_at:new Date().toISOString()};
  }catch(e){return {source:line,status:e instanceof Error?e.message:'Lookup failed',checked_at:new Date().toISOString()};}
 }));
}
