import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const checks=[
 ['gleif','Microsoft','company'],
 ['ownership','5493001KJTIIGC8Y1R12','relationship'],
 ['government','software','Recipient Name'],
 ['funding','AI','title'],
 ['dns','example.com','DNS status 0'],
 ['freshness','https://github.com/alltheplaces/alltheplaces\nhttps://huggingface.co/datasets/cleanyield/weekly-tech-hiring-index','metadata_updated']
];
for(const [id,input,expected] of checks){
 test('live '+id,async({page})=>{
  test.setTimeout(150000);
  await page.goto('/#tool-'+id);
  await page.locator('main textarea').first().fill(input);
  if(id==='government'||id==='funding') await page.locator('input[type=date]').first().fill('2025-01-01');
  if(id==='government') await page.locator('input[type=date]').nth(1).fill('2025-12-31');
  await page.getByRole('button',{name:'Run tool'}).click();
  await expect(page.getByRole('status')).toBeVisible({timeout:130000});
  await expect(page.locator('main table')).toContainText(expected);
  expect(await page.locator('main tbody tr').count()).toBeGreaterThan(0);
  if(id==='freshness') {
   const results=page.locator('main tbody tr');
   expect(await results.count()).toBe(2);
   expect(await results.filter({hasText:'Metadata'}).count()).toBeGreaterThan(0);
  }
  if(id==='ownership') await expect(page.locator('main table')).not.toContainText(/Lookup failed|HTTP [45]\d\d/);
 });
}
test('live Overture lead list',async({page})=>{
 test.setTimeout(180000);
 await page.addInitScript(()=>{Object.defineProperty(window,'showSaveFilePicker',{configurable:true,value:undefined});});
 await page.goto('/#tool-overture-leads');
 await page.locator('select[aria-label="Country"]').selectOption('MT');
 await page.locator('input[aria-label="Business type"]').fill('restaurant');
 await page.getByRole('button',{name:'Build the list',exact:true}).click();
 await expect(page.getByRole('status')).toBeVisible({timeout:60000});
 await expect(page.locator('main table')).toContainText('restaurant',{timeout:150000});
 expect(await page.locator('main tbody tr').count()).toBeGreaterThan(0);
 await expect(page.getByText(/businesses match/)).toBeVisible();
 const pending=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download all matches as CSV',exact:true}).click();
 const file=await pending;
 const csv=await readFile(await file.path(),'utf8');
 expect(csv.split('\n')[0]).toContain('name,category,taxonomy');
});

test('technology filter reads the table directly',async({page})=>{
 test.setTimeout(120000);
 const searchCalls=[];page.on('request',r=>{if(r.url().includes('datasets-server'))searchCalls.push(r.url());});
 await page.goto('/#tool-tech-filter');
 await page.getByRole('button',{name:'Shopify',exact:true}).click();
 await expect(page.locator('main table tbody tr')).toHaveCount(100,{timeout:90000});
 await expect(page.locator('main table tbody tr').first()).toContainText('Shopify');
 await page.getByRole('button',{name:'Load 100 more'}).click();
 await expect(page.locator('main table tbody tr')).toHaveCount(200);
 expect(searchCalls).toEqual([]);
});
