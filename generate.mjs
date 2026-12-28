import { createServer } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});
try {
  const { CALCS } = await server.ssrLoadModule('/src/lib/calculators/index.ts');
  const { softwarePath } = await server.ssrLoadModule('/src/lib/buyer.ts');
  const { default: Calc } = await server.ssrLoadModule('/src/components/CalcView.tsx');
  const { titles, discount, guides } = await server.ssrLoadModule('/src/lib/guides.ts');
  const { Pages } = await server.ssrLoadModule('/src/components/Pages.tsx');
  const { default: Home } = await server.ssrLoadModule('/src/components/OffersHome.tsx');
  const { getTool } = await server.ssrLoadModule('/src/lib/tools.ts');
  const { default: ToolLandingPage } = await server.ssrLoadModule('/src/components/ToolLandingPage.tsx');
  const origin = 'https://efficientads.eu';
  const template = await readFile('dist/index.html', 'utf8');
  const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const paths = [discount];
  async function emit(path, title, description, element, socialImage) {
    const url = origin + path;
    const meta = `<title>${escape(title)} | Efficient Ads</title>
      <link rel="canonical" href="${url}">
      <meta name="description" content="${escape(description)}">
      <meta property="og:url" content="${url}">
      <meta property="og:title" content="${escape(title)}">
      <meta property="og:description" content="${escape(description)}">${socialImage ? `
      <meta property="og:image" content="${origin}${socialImage.url}">
      <meta property="og:image:alt" content="${escape(socialImage.alt)}">
      <meta name="twitter:image" content="${origin}${socialImage.url}">` : ''}`;
    const html = template
      .replace(/<title>[\s\S]*?(?=<meta name="twitter:card")/, () => meta)
      .replace(
        '<div id="root"></div>',
        () =>
          '<div id="root"><main class="ea-site ea-main"><a href="/">Efficient Ads</a>' +
          renderToString(element) +
          '</main></div>',
      );
    await mkdir('dist' + path, { recursive: true });
    await writeFile('dist' + path + 'index.html', html);
    paths.push(path);
  }
  await emit(
    '/',
    'Business software and ROI calculators',
    'Compare software by business problem and model costs, savings and potential profit.',
    h(Home),
  );
  const missedLeadTool = getTool('tool-missed-lead-calculator');
  if (!missedLeadTool) throw new Error('Missing missed-lead calculator tool definition.');
  await emit(
    '/tools/missed-lead-follow-up-calculator/',
    'Missed Lead Follow-Up Calculator',
    'Estimate break-even bookings for better follow-up using your own inquiry counts, booking rate, contribution margin and monthly cost. Export your assumptions and result as a CSV.',
    h(ToolLandingPage, { tool: missedLeadTool }),
    {
      url: '/images/missed-lead-calculator-pin.png',
      alt: 'Free missed-lead follow-up calculator and CSV report; estimates use your inputs and are not actual results.',
    },
  );
  for (const calc of CALCS) {
    const path = softwarePath(calc.id);
    await emit(
      path,
      calc.name + ' ROI calculator, costs and alternatives',
      calc.title + ' Compare scenarios and check when ' + calc.name + ' could pay off.',
      h(Calc, { calc, shareUrl: origin + path }),
    );
  }
  for (const [path, title] of Object.entries(titles)) {
    const guide = guides.find((g) => path.includes('/' + g.slug + '/'));
    await emit(
      path,
      title,
      (path === '/free-trials/' &&
        'Compare the free plans, trials and credits of 41 business tools, with the main limit or cost behind each one.') ||
        (guide?.intro ?? title + '. Explore business tools, pricing assumptions and practical alternatives.'),
      h(Pages, { path }),
    );
  }
  await writeFile(
    'dist/sitemap.xml',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths.map((p) => '<url><loc>' + origin + p + '</loc></url>').join('\n') +
      '</urlset>',
  );
} finally {
  await server.close();
}
