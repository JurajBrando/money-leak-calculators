import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const open=async(page,id)=>{await page.goto('/#tool-'+id);await expect(page.locator('main h2')).toBeVisible();};
const run=async(page)=>{await page.getByRole('button',{name:'Run tool',exact:true}).click();await expect(page.getByRole('status')).toBeVisible();};
const download=async(page,name)=>{const pending=page.waitForEvent('download');await page.getByRole('button',{name,exact:true}).click();const file=await pending;return readFile(await file.path(),'utf8');};
test('CSV upload, deduplicate and download',async({page})=>{
 await open(page,'business-data');
 await page.locator('input[type=file]').setInputFiles({name:'companies.csv',mimeType:'text/csv',buffer:Buffer.from('company,domain\nAlpha,alpha.com\nDuplicate,alpha.com\nBeta,beta.com')});
 await expect(page.locator('textarea').first()).toHaveValue(/Beta/);
 await page.getByRole('button',{name:'Process CSV'}).click();
 await expect(page.getByRole('status')).toHaveText('2 output rows');
 const output=await download(page,'Download CSV');expect(output).toContain('alpha.com');expect(output).toContain('beta.com');expect(output).not.toContain('Duplicate');
});
for(const [mode,count] of [['dedupe',1],['exclude',0],['domains',1],['merge',3],['join',2],['profile',2]]){
 test('studio '+mode,async({page})=>{await open(page,'business-data');await page.locator('select').selectOption(mode);await page.getByRole('button',{name:'Process CSV'}).click();await expect(page.getByRole('status')).toHaveText(count+' output rows');});
}
test('snapshot comparison and invalid keys',async({page})=>{
 await open(page,'business-data');await page.locator('select').selectOption('changes');await page.getByRole('button',{name:'Process CSV'}).click();await expect(page.getByRole('alert')).toContainText('unique');
 await page.locator('textarea').nth(0).fill('company,domain\nNew,new.com');await page.locator('textarea').nth(1).fill('company,domain\nOld,old.com');await page.getByRole('button',{name:'Process CSV'}).click();await expect(page.getByRole('status')).toHaveText('2 output rows');
});
for(const [id,value] of [['enrichment','Software'],['matching','exact normalized name'],['normalize','normalized_company_name'],['crm','Company Name'],['opportunities','New funding'],['conversion','Example']]){
 test('local tool '+id,async({page})=>{await open(page,id);await run(page);await expect(page.locator('main table')).toContainText(value);expect(await download(page,'Download CSV')).toContain(value);});
}
test('JSON and JSONL export',async({page})=>{
 await open(page,'conversion');for(const mode of ['csv-to-json','csv-to-jsonl']){await page.locator('select').selectOption(mode);await page.locator('textarea').fill('company,country\nAlpha,GB');await run(page);const result=await download(page,mode==='csv-to-json'?'Download JSON':'Download JSONL');expect(JSON.parse(result)).toEqual(mode==='csv-to-json'?[{company:'Alpha',country:'GB'}]:{company:'Alpha',country:'GB'});}
});
test('mobile layout and navigation',async({page})=>{
 await page.setViewportSize({width:375,height:812});await open(page,'business-data');await page.getByRole('button',{name:'Process CSV'}).click();await expect(page.getByRole('status')).toHaveText('1 output rows');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);await page.getByRole('button',{name:'Choose another tool in this group'}).click();await page.getByRole('button',{name:'CRM import formatter',exact:true}).click();await expect(page.locator('main h2')).toHaveText('CRM import formatter');
});
test('API failure is visible and retryable',async({page})=>{
 await page.route('https://api.gleif.org/**',r=>r.fulfill({status:429,contentType:'application/json',body:'{}',headers:{'access-control-allow-origin':'*'}}));await open(page,'gleif');await page.getByRole('button',{name:'Run tool'}).click();await expect(page.getByRole('alert')).toContainText('429');await expect(page.getByRole('button',{name:'Run tool'})).toBeEnabled();
});

test('plain language homepage and direct actions',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:'Keep more of the money you earn.'})).toBeVisible();
 await page.getByRole('button',{name:/Stop losing jobs/}).click();await expect(page.locator('main h2')).toContainText('jobs');
 await page.getByRole('button',{name:'Home / all tools',exact:false}).click();await page.getByLabel('What are you looking for?').fill('invoice');await expect(page.getByRole('button',{name:/Turn an invoice or receipt/})).toBeVisible();
});
