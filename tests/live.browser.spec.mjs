import { test, expect } from '@playwright/test';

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
  if(id==='freshness') expect(await page.locator('main tbody tr').filter({hasText:'Metadata'}).count()).toBe(2);
  if(id==='ownership') await expect(page.locator('main table')).not.toContainText(/Lookup failed|HTTP [45]\d\d/);
 });
}
