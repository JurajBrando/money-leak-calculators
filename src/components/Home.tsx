import { useState } from 'react';
import { PhoneMissed, ReceiptText, HardHat, Users, Wallet, Search, ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { CALCS } from '@/lib/calculators';
import { TOOLS } from '@/lib/tools';
import { RESOURCES } from '@/lib/resources';

const tasks = [
 {id:'quoteiq', title:'Stop losing jobs', detail:'Missed calls and forgotten quotes? See what they could be costing you.', action:'Check lost jobs', icon:PhoneMissed},
 {id:'tool-invoice',title:'Save time on paperwork',detail:'Turn a photo of a receipt or invoice into an editable list.',action:'Open an invoice',icon:ReceiptText},
 {id:'tool-site-order',title:'Make sense of site orders',detail:'Turn a photo of a written order or plan into a list you can check.',action:'Open a site order',icon:HardHat},
 {id:'tool-new-companies',title:'Find new customers',detail:'Look up newly registered businesses that may need your services.',action:'Find businesses',icon:Users},
 {id:'save',title:'Cut business expenses',detail:'Explore ways to spend less on payments, software and everyday tasks.',action:'Find savings',icon:Wallet},
 {id:'tool-government',title:'Find companies winning work',detail:'See who has won US government contracts and may need suppliers.',action:'Search contracts',icon:Search},
];
const aliases:Record<string,string>={'quoteiq':'missed calls quotes plumbing roofing electrician builder cleaning jobs phone trades','tool-invoice':'receipt paperwork bills photo spreadsheet excel','tool-site-order':'construction handwritten orders drawing plans','tool-new-companies':'customers leads sales prospect new business','tool-business-data':'excel spreadsheet duplicates merge clean lists','tool-dns':'website email domain','tool-government':'government contracts suppliers subcontracting'};
const catalog=[
 ...CALCS.map(c=>({id:c.id,name:c.title,description:c.blurb,kind:'Money calculator',keywords:c.name+' '+c.category})),
 ...TOOLS.map(t=>({id:t.id,name:t.title,description:t.blurb,kind:'Free tool',keywords:t.name})),
 ...RESOURCES.map(r=>({id:r.id,name:r.name,description:r.blurb,kind:'Data download',keywords:r.title})),
];
export default function Home({select}:{select:(id:string)=>void}){
 const [query,setQuery]=useState('');
 const [all,setAll]=useState(false);
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const matches=catalog.filter(x=>terms.every(t=>(x.name+' '+x.description+' '+x.keywords+' '+(aliases[x.id]??'')+' '+x.kind).toLowerCase().includes(t)));
 const saveId=CALCS.find(c=>c.category==='Save Money')?.id??CALCS[0].id;
 return <div className="space-y-8">
  <section className="rounded-2xl bg-slate-900 p-5 text-white sm:p-9">
   <p className="mb-3 text-sm font-semibold text-teal-200">Free tools for everyday business</p>
   <h2 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Keep more of the money you earn.</h2>
   <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-200">Find lost income, save time on paperwork and discover new customers. Pick a problem below. No account needed to use our tools.</p>
   <div className="mt-5 flex flex-wrap gap-3">
    <button className="rounded-lg bg-teal-300 px-5 py-3 text-base font-semibold text-slate-900 hover:bg-teal-200" onClick={()=>select('quoteiq')}>Check how much work you lose <ArrowRight className="ml-1 inline" size={18}/></button>
    <a className="rounded-lg border border-slate-500 px-5 py-3 font-semibold text-white" href="#find-tools" onClick={e=>{e.preventDefault();document.getElementById('find-tools')?.scrollIntoView({block:'start'});}}>Find a free tool</a>
   </div>
   <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200"><span><CheckCircle2 className="mr-1 inline" size={17}/> Free to use</span><span><Clock className="mr-1 inline" size={17}/> Start in seconds</span><span><CheckCircle2 className="mr-1 inline" size={17}/> No sign-up on this site</span></div>
  </section>
  <section aria-labelledby="tasks-heading"><h2 id="tasks-heading" className="mb-2 text-2xl font-semibold">What do you need help with?</h2><p className="mb-4 text-slate-600">Choose what you want to get done.</p>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{tasks.map(({id,title,detail,action,icon:Icon})=><button key={id} onClick={()=>select(id==='save'?saveId:id)} className="flex min-w-0 flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-800"><Icon className="mb-3 text-teal-800" size={29} aria-hidden="true"/><span className="text-xl font-semibold">{title}</span><span className="mt-2 flex-1 leading-relaxed text-slate-600">{detail}</span><span className="mt-4 font-semibold text-teal-900">{action} <ArrowRight className="inline" size={17}/></span></button>)}</div>
  </section>
  <section id="find-tools" className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5" aria-labelledby="search-heading">
   <h2 id="search-heading" className="text-2xl font-semibold">Find any tool</h2><p className="mt-1 text-slate-600">Search by a problem or a word, like invoice, roofing, advertising or customers.</p>
   <label className="mt-4 block font-semibold" htmlFor="tool-search">What are you looking for?</label><input id="tool-search" className="mt-2 min-h-12 w-full rounded-lg border border-slate-400 px-3 text-base" value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. invoice, missed calls, customers"/>
   {(terms.length>0||all)?<><p role="status" className="my-3 text-sm text-slate-600">{matches.length} results</p><div className="grid gap-2 sm:grid-cols-2">{matches.map(item=><button key={item.id} onClick={()=>select(item.id)} className="rounded-lg border border-slate-200 p-3 text-left hover:border-teal-700"><span className="block text-xs font-semibold text-teal-800">{item.kind}</span><span className="block font-semibold">{item.name}</span><span className="text-sm text-slate-600">{item.description}</span></button>)}</div>{!matches.length&&<p>Try a shorter word, such as jobs or invoices.</p>}</>:<button className="mt-4 rounded-lg border border-teal-800 px-4 py-3 font-semibold text-teal-900" onClick={()=>setAll(true)}>Browse all {catalog.length} calculators, tools and downloads</button>}
  </section>
  <p className="text-sm leading-relaxed text-slate-600">Calculations are estimates, not guaranteed savings. Some recommended services are paid and use referral links; the calculators and tools on this site are free.</p>
 </div>;
}
