import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('company research survives unavailable providers and keeps imported HTML inert', async ({ page }) => {
  const requests = [];
  await page.route('https://**', (route) => {
    const url = route.request().url();
    requests.push(url);
    if (url === 'https://r.jina.ai/https://example.com/')
      return route.fulfill({
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'x-return-format' },
        contentType: 'text/plain',
        body: `<title>City Glass</title><h1>Sunroof repair</h1><a href="tel:123">Call now</a>
        <script>window.injected=true</script><img src="https://example.com/hidden">
        <script src="/wp-content/js/site.js"></script>
        <script type="application/ld+json">{"@graph":[{"@type":"Product","aggregateRating":{"ratingValue":5,"reviewCount":999}},{"@type":"AutoRepair","name":"City Glass","address":{"addressLocality":"Miami"},"aggregateRating":{"ratingValue":4.3,"reviewCount":82}}]}</script>`,
      });
    return route.abort();
  });
  await page.goto('/website-report/');
  await page.getByLabel('Website', { exact: true }).fill('https://example.com/private?secret=1');
  await page.getByText('Build my report').click();
  const report = page.locator('.company-readout');
  await expect(report).toContainText('vehicle year');
  await expect(report).toContainText('WordPress');
  await expect(report).toContainText('82 ratings');
  await expect(report).not.toContainText('999 ratings');
  await expect(report.locator('a')).toHaveAttribute('href', /City%20Glass%20Miami/);
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV', exact: true }).click();
  const csv = await readFile(await (await event).path(), 'utf8');
  expect(csv).toContain('Campaign test');
  expect(csv).toContain('Company-published rating');
  expect(csv).not.toContain('Brand protection');
  expect(requests.join(' ')).not.toMatch(/dnsniffer|private|secret|hidden/);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();
});

test('direct shop HTML takes precedence over relay and product stars stay out of ratings', async ({
  page,
}) => {
  await page.route('https://**', (route) =>
    route.request().url() === 'https://example.com/'
      ? route.fulfill({
          headers: { 'access-control-allow-origin': '*' },
          contentType: 'text/html',
          body: `<title>Moonroof repair kits</title><button>Add to cart</button>
      <script type="application/ld+json">{"@type":"Product","aggregateRating":{"ratingValue":5,"reviewCount":999}}</script>`,
        })
      : route.abort(),
  );
  await page.goto('/website-report/');
  await page.getByLabel('Website', { exact: true }).fill('example.com');
  await page.getByText('Build my report').click();
  const report = page.locator('.company-readout');
  await expect(report).toContainText('cost per paid order');
  await expect(report).not.toContainText('Company-published rating');
});
