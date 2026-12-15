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
 await page.setViewportSize({width:375,height:812});await open(page,'business-data');await page.getByRole('button',{name:'Process CSV'}).click();await expect(page.getByRole('status')).toHaveText('1 output rows');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
 await page.getByRole('link',{name:'Back to Free Tools'}).click();
 await page.getByRole('searchbox',{name:'Search free tools'}).fill('CRM');
 await page.getByRole('link',{name:'Open Format any list for a CRM',exact:true}).click();
 await expect(page.locator('main h2')).toHaveText('CRM import formatter');
});
test('API failure is visible and retryable',async({page})=>{
 await page.route('https://api.gleif.org/**',r=>r.fulfill({status:429,contentType:'application/json',body:'{}',headers:{'access-control-allow-origin':'*'}}));await open(page,'gleif');await page.getByRole('button',{name:'Run tool'}).click();await expect(page.getByRole('alert')).toContainText('429');await expect(page.getByRole('button',{name:'Run tool'})).toBeEnabled();
});
test('Overture lead list renders its controls',async({page})=>{
 await open(page,'overture-leads');
 await expect(page.locator('main h2')).toHaveText('Build a business lead list from Overture Maps');
 await expect(page.locator('select[aria-label="Country"]')).toHaveValue('SK');
 await expect(page.getByRole('button',{name:'Dentist',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Build the list',exact:true})).toBeEnabled();
 await expect(page.getByText('Only rows with a phone, a website or an email')).toBeVisible();
});
test('search tools and downloads have separate catalogs',async({page})=>{
 await page.goto('/#start');
 await page.getByRole('button',{name:/All free tools/}).click();
 await expect(page.getByRole('heading',{name:'Free Tools',level:1})).toBeVisible();
 await page.getByLabel('Filter by task').selectOption({label:'Find leads & companies'});
 for(const name of ['Find 381M domains by keyword','Find sites by the tech they run','Build a lead list from the map']) await expect(page.getByRole('link',{name:'Open '+name,exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Open Build a lead list from the map',exact:true}).click();
 await expect(page.locator('main h2')).toHaveText('Build a business lead list from Overture Maps');
 await expect(page).toHaveURL(/#tool-overture-leads$/);
 await page.getByRole('link',{name:'Resources',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Free Resources',level:1})).toBeVisible();
 await expect(page.getByRole('link',{name:/Get data for/}).first()).toBeVisible();
});
