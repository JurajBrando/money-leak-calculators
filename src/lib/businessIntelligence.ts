import { parseCsv } from './datasets';

export type Row = Record<string,string>;
export function table(text: string): Row[] {
  const {header,rows}=parseCsv(text);
  if (!header.length || header.some(h=>!h) || new Set(header).size!==header.length || rows.some(r=>r.length!==header.length)) throw Error('Use a CSV with unique headers and consistent column counts.');
  return rows.map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]])));
}
const LEGAL = new Set(['limited','ltd','incorporated','inc','llc','llp','lp','plc','pvt','pvtltd','corp','corporation','company','co','pty','pte','gmbh','mbh','ag','kg','ug','se','sa','sas','sarl','srl','spa','bv','nv','ab','as','asa','abp','oy','oyj','kft','zrt','sro','spol','doo','kk','bhd','sdn','jsc','ojsc','cjsc','oao','zao','pao','ltda','sl','slu','sac','eirl','cpt','aktiengesellschaft','holdings','group']);
const FOLD: Record<string,string> = {'\u00df':'ss','\u00f8':'o','\u0111':'d','\u0142':'l','\u00e6':'ae','\u0153':'oe','\u00fe':'th','\u00f0':'d','\u0131':'i','\u0127':'h','\u0167':'t'};

/** Lower-case, strip accents, quotes and punctuation, merge initials (U.S. -> us),
 *  then drop trailing legal forms so ACME LIMITED and Acme Ltd land on one key. */
export function normalizeName(s: string): string {
  const folded = s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[\u00df\u00f8\u0111\u0142\u00e6\u0153\u00fe\u00f0\u0131\u0127\u0167]/g, (c) => FOLD[c]);
  const parts = folded.replace(/['\u2019\u0060\u00b4]/g, '').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    if (parts[i].length === 1) {
      let j = i, run = '';
      while (j < parts.length && parts[j].length === 1) { run += parts[j]; j += 1; }
      tokens.push(run);
      i = j - 1;
    } else tokens.push(parts[i]);
  }
  while (tokens.length > 1 && LEGAL.has(tokens[tokens.length - 1])) tokens.pop();
  if (tokens.length > 1 && tokens[0] === 'the') tokens.shift();
  return tokens.join(' ');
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
const distance = (a: string, b: string): number => {
  const m = a.length, n = b.length;
  if (!m || !n) return Math.max(m, n);
  let two: number[] = [];
  let one: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    const row: number[] = [i];
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, (two[j - 2] ?? 0) + 1);
      row.push(v);
    }
    two = one;
    one = row;
  }
  return one[n];
};

/** Join on the normalized name first. When nothing matches exactly, allow one
 *  close spelling (one or two keystrokes apart, clearly better than any other
 *  candidate) and label the row so the match can be reviewed. */
export function matchCompanies(left: Row[], right: Row[], key: string, otherKey: string): Row[] {
  if (!key || !otherKey || (left.length && !(key in left[0])) || (right.length && !(otherKey in right[0]))) throw Error('Matching columns must exist.');
  const index = new Map<string, Row[]>();
  for (const r of right) {
    const k = normalizeName(r[otherKey] ?? '');
    if (k) index.set(k, [...(index.get(k) ?? []), r]);
  }
  const buckets = new Map<string, string[]>();
  for (const k of index.keys()) if (k.length >= 6) buckets.set(k[0], [...(buckets.get(k[0]) ?? []), k]);
  const used = new Set(left.flatMap(r => Object.keys(r)));
  const unique = (s: string) => { while (used.has(s)) s = 'match_' + s; used.add(s); return s; };
  const status = unique('match_status'), count = unique('match_count');
  const fields = [...new Set(right.flatMap(r => Object.keys(r)))].map(h => [h, unique('reference_' + h)]);
  return left.map(r => {
    const name = normalizeName(r[key] ?? '');
    let hits = index.get(name) ?? [];
    let how = 'exact normalized name';
    if (!hits.length && name.length >= 6) {
      let best = 0, second = 0, bestKey = '';
      for (const candidate of buckets.get(name[0]) ?? []) {
        if (Math.abs(candidate.length - name.length) > 3) continue;
        const score = 1 - distance(name, candidate) / Math.max(name.length, candidate.length);
        if (score > best) { second = best; best = score; bestKey = candidate; }
        else if (score > second) second = score;
      }
      if (best >= 0.85 && best - second >= 0.04) { hits = index.get(bestKey) ?? []; how = 'fuzzy name'; }
    }
    return { ...r, [status]: hits.length === 1 ? how : hits.length ? 'ambiguous' : 'unmatched', [count]: String(hits.length), ...Object.fromEntries(fields.map(([h, out]) => [out, hits.length === 1 ? hits[0][h] ?? '' : ''])) };
  });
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
