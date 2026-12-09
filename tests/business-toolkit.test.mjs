import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir=await mkdtemp(join(tmpdir(),'business-test-'));
await build({entryPoints:['src/lib/businessIntelligence.ts','src/lib/businessData.ts','src/lib/calculators/index.ts','src/lib/tools.ts','src/lib/resources.ts','src/lib/labels.ts'],bundle:true,platform:'node',format:'cjs',outdir:dir,entryNames:'[name]',tsconfig:'tsconfig.app.json'});
const lib=(await import(pathToFileURL(join(dir,'businessIntelligence.js')).href)).default;
const studio=(await import(pathToFileURL(join(dir,'businessData.js')).href)).default;
const calcLib=await import(pathToFileURL(join(dir,'index.js')).href);
const toolLib=await import(pathToFileURL(join(dir,'tools.js')).href);
const resLib=await import(pathToFileURL(join(dir,'resources.js')).href);
const labels=await import(pathToFileURL(join(dir,'labels.js')).href);
test('normalizes real registry name variants',()=>{
 const same=[
  ['ACME LIMITED','Acme Ltd'],['MICROSOFT CORPORATION','Microsoft Corp.'],['SAP SE','SAP'],
  ['ASML HOLDING N.V.','ASML Holding'],['BANCO SANTANDER, S.A.','Banco Santander SA'],
  ['FERRARI S.p.A.','Ferrari SPA'],['ESET, spol. s r.o.','ESET spol sro'],
  ['MAERSK A/S','Maersk AS'],['U.S. BANCORP','US Bancorp'],['AT&T INC.','AT & T'],
  ["MCDONALD'S CORPORATION",'McDonalds'],['COCA-COLA COMPANY','Coca Cola Co'],
  ['THE HOME DEPOT, INC.','Home Depot'],['SKODA AUTO a.s.','\u0160koda Auto AS'],
  ['LODZ SPECIAL ZONE','\u0141\u00f3d\u017a Special Zone'],['3M COMPANY','3M'],
  ['SAMSUNG ELECTRONICS CO., LTD.','Samsung Electronics'],['EQUINOR ASA','Equinor'],
 ];
 for(const [a,b] of same) assert.equal(lib.normalizeName(a),lib.normalizeName(b),a+' vs '+b);
});
test('matching joins one close spelling',()=>{
 const r=lib.matchCompanies([{company:'Microsft Corp'}],[{name:'Microsoft Corporation',country:'US'}],'company','name')[0];
 assert.equal(r.match_status,'fuzzy name');assert.equal(r.reference_country,'US');
});
test('matching keeps different companies apart',()=>{
 const right=['Microsoft','Airbus','Kone','Apple','Google'].map(name=>({name}));
 const left=['Microsoft Store','Airbnb','Konecranes','Apple Music','Google Cloud'].map(company=>({company}));
 for(const row of lib.matchCompanies(left,right,'company','name')) assert.equal(row.match_status,'unmatched',row.company);
});
test('company normalization',()=>assert.equal(lib.normalizeName('Éxample, GmbH'),'example'));
test('CSV quoted values',()=>assert.deepEqual(lib.table('company,city\n"Example, Ltd",Paris'),[{company:'Example, Ltd',city:'Paris'}]));
test('JSONL conversion',()=>assert.deepEqual(lib.jsonRows('{"a":1}\n{"a":2}'),[{a:'1'},{a:'2'}]));
test('nested JSON',()=>assert.deepEqual(lib.jsonRows('[{"a":{"b":1}}]'),[{a:'{"b":1}'}]));
test('CSV formula protection',()=>assert.ok(lib.csv([{a:'=1+1'}]).includes("'=1+1")));
test('unique company enrichment',()=>assert.equal(lib.matchCompanies([{company:'Example Ltd'}],[{name:'Example',country:'GB'}],'company','name')[0].reference_country,'GB'));
test('ambiguous matches not enriched',()=>{const r=lib.matchCompanies([{company:'Example'}],[{name:'Example Ltd',country:'GB'},{name:'Example GmbH',country:'DE'}],'company','name')[0];assert.equal(r.match_status,'ambiguous');assert.equal(r.reference_country,'');});
test('unmatched companies retained',()=>assert.equal(lib.matchCompanies([{company:'Other'}],[{name:'Example'}],'company','name')[0].match_status,'unmatched'));
const p=studio.processBusinessData;
test('dedupe',()=>assert.deepEqual(p('dedupe','id,name\n1,A\n1,B','','id'),[['id','name'],['1','A']]));
test('exclude',()=>assert.deepEqual(p('exclude','id,name\n1,A\n2,B','id\n1','id'),[['id','name'],['2','B']]));
test('changes',()=>assert.deepEqual(p('changes','id,name\n1,A\n2,B','id,name\n1,C\n3,D','id'),[['key','change'],['1','modified'],['2','added'],['3','removed']]));
test('domains',()=>assert.deepEqual(p('domains','url\nhttps://www.example.com/a\nhttps://example.com/b','','url'),[['domain'],['example.com']]));
test('merge',()=>assert.deepEqual(p('merge','id,name\n1,A','id,city\n2,B',''),[['id','name','city'],['1','A',''],['2','','B']]));
test('join',()=>assert.deepEqual(p('join','id,name\n1,A\n2,B','id,city\n1,X','id'),[['id','name','city'],['1','A','X'],['2','B','']]));
test('profile',()=>assert.deepEqual(p('profile','id,name\n1,A\n2,','',''),[['column','rows','nonempty','empty','distinct nonempty'],['id','2','2','0','2'],['name','2','1','1','1']]));
test('GLEIF parser',()=>assert.equal(lib.gleifRows({data:[{id:'ABC',attributes:{entity:{legalName:{name:'Example'},legalAddress:{country:'GB'}}}}]})[0].company,'Example'));
test('public API adapters with mocked responses',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async (url,init)=>{
  const u=new URL(url);
  if(u.hostname==='api.usaspending.gov'){assert.equal(init.method,'POST');return Response.json({results:[{'Recipient Name':'Example'}]});}
  if(u.hostname==='hn.algolia.com')return Response.json({hits:[{title:'Example funding',objectID:'1'}]});
  if(u.hostname==='dns.google')return Response.json({Status:0,Answer:[{data:'test',TTL:60}]});
  if(u.hostname==='api.github.com')return Response.json({pushed_at:'2026-01-01T00:00:00Z'});
  if(u.hostname==='huggingface.co')return Response.json({lastModified:'2026-01-01T00:00:00Z'});
  if(u.hostname==='api.gleif.org')return Response.json({data:[{id:'ABC',attributes:{entity:{legalName:{name:'Example'}}}}]});
  throw Error('Unexpected request');
 };
 try{
  assert.equal((await lib.contracts('software','2026-01-01','2026-01-31'))[0]['Recipient Name'],'Example');
  assert.equal((await lib.funding('AI','2026-01-01'))[0].title,'Example funding');
  assert.equal((await lib.dns('example.com')).length,6);
  assert.equal((await lib.lookupGLEIF('Example'))[0].company,'Example');
  assert.equal((await lib.freshness('https://github.com/a/b\nhttps://huggingface.co/datasets/a/b')).length,2);
 }finally{globalThis.fetch=original;}
});
test.after(async()=>rm(dir,{recursive:true,force:true}));

test('every calculator sits in one of the five nav groups',()=>{
 const groups=calcLib.CATEGORIES.map((c)=>c.label);
 assert.deepEqual(groups,['Recommended Software','Save Money','Get More Customers','Save Time']);
 const ids=calcLib.CATEGORIES.flatMap((c)=>c.calcs.map((x)=>x.id));
 assert.equal(ids.length,calcLib.CALCS.length);
 assert.equal(new Set(ids).size,ids.length);
 for(const c of calcLib.CALCS) assert.ok(c.category, c.id+' has no group');
});

test('every free tool and dataset has a benefit-first tab label',()=>{
 for(const t of toolLib.TOOLS) assert.ok(labels.TOOL_LABELS[t.id],'no label for '+t.id);
 for(const r of resLib.RESOURCES) assert.ok(labels.RESOURCE_LABELS[r.id],'no label for '+r.id);
 const all=[...Object.values(labels.TOOL_LABELS),...Object.values(labels.RESOURCE_LABELS)];
 assert.equal(new Set(all).size,all.length);
});
