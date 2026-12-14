import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});
try {
  const { website, importedReviews, lighthouse, reviewBatch } =
    await server.ssrLoadModule('/src/lib/siteReport.ts');
  const target = website('https://www.example.com/orders?secret=1#test');
  assert.equal(target.url, 'https://www.example.com/');
  assert.equal(target.domain, 'example.com');
  for (const sample of [
    'localhost',
    '192.168.1.1',
    'ftp://example.com',
    'https://user@example.com',
    'example.com:8080',
    '[::1]',
  ])
    assert.throws(() => website(sample));
  const ratings = importedReviews({
    reviews: [
      { starRating: 'THREE', comment: 'not in output' },
      { starRating: 'ONE', reviewReply: { comment: 'handled' } },
      { starRating: 'FIVE' },
    ],
  });
  assert.match(ratings.findings[1].evidence, /2 of 3.*1 without/);
  assert.doesNotMatch(JSON.stringify(ratings), /not in output|handled/);
  assert.throws(() => reviewBatch(10, 6, 'test'));
  assert.throws(() => importedReviews({ reviews: [] }));
  const audit = {
    finalUrl: 'https://example.com/',
    categories: { performance: { score: 0.8, auditRefs: [{ id: 'sample' }] } },
    audits: {
      'document-title': { score: 0 },
      'is-on-https': { score: 1 },
      'image-alt': { score: null },
      'network-requests': { details: { items: [{ url: 'https://js.stripe.com/path?private=1' }] } },
    },
  };
  const results = lighthouse({ lighthouseResult: audit }, target, 'test');
  assert.equal(results.findings.find((f) => f.name === 'Page title').status, 'Fix');
  assert.equal(results.findings.find((f) => f.name === 'Secure page delivery').status, 'Observed');
  assert.ok(!results.findings.some((f) => f.name === 'Image alternatives'));
  assert.match(JSON.stringify(results), /Stripe/);
  assert.doesNotMatch(JSON.stringify(results), /private=1/);
  assert.throws(() => lighthouse(audit, website('example.org'), 'test'));
  console.log('Checked report inputs, attribution and partial results.');
  const { story, cuts } = await server.ssrLoadModule('/src/lib/promoStory.ts');
  const lead = {title: 'Map lead search report', finding: '128 matching locations', detail: 'Example'};
  const { makeSlides } = await server.ssrLoadModule('/src/lib/socialSlides.ts');
  const deck = makeSlides(lead);
  assert.equal(deck.length, 5);
  assert.equal(deck[3].headline, lead.finding);
  assert.ok(deck.every(slide => slide.headline.trim()));
  const sample = makeSlides({ ...lead, title: 'HighLevel estimate', inputs: ['6 tools'],
    spec: { kind: 'calculator', id: 'highlevel', resultLabel: 'EXAMPLE ESTIMATE', path: '/software/highlevel/' } });
  assert.equal(sample[1].body, '6 tools');
  assert.equal(sample[3].label, 'EXAMPLE ESTIMATE');
  assert.equal(sample[4].path, '/software/highlevel/');
  const variants = cuts.map((_, i) => story(lead, i));
  assert.equal(new Set(variants.map(v => v.lines[0])).size, cuts.length);
  assert.ok(variants.every(v => v.subject === 'map' && v.lines.includes(lead.finding)));
  assert.equal(story({...lead, title: 'Website audit'}, 0).subject, 'scan');
  assert.equal(story({...lead, dataset: true}, 2).lines[3], 'Get the data free');
  const { RESOURCES } = await server.ssrLoadModule('/src/lib/resources.ts');
  const scripts = RESOURCES.map(({id, title}) => story({
    ...lead, title, spec: {id, kind:'resource'}, highlight:'Source coverage'
  }, 3).walkthrough);
  assert.equal(new Set(scripts.map(s => s.hook)).size, RESOURCES.length);
  assert.ok(scripts.every(s => s.result === 'Source coverage' && s.label !== 'FREE RESOURCE'));
  const qr = story({...lead, title:'UTM link + QR code', spec:{id:'tool-campaign-tagging',kind:'tool'}}, 3);
  assert.match(qr.walkthrough.ctaTitle, /QR/);
  assert.doesNotMatch(qr.walkthrough.actionOne, /upload/i);
  const calculator = story({...lead, title:'HighLevel estimate', spec:{kind:'calculator',hook:'Worth it?'}}, 3);
  assert.doesNotMatch(calculator.walkthrough.ctaTitle, /Worth it/);
  assert.equal(calculator.walkthrough.hook, 'Worth it?');
  const { CALCS, getCalc, defaultValues } = await server.ssrLoadModule('/src/lib/calculators/index.ts');
  const { topics, blank, demoSheet, localReview, auditPlan, estimate, auditOutputs } =
    await server.ssrLoadModule('/src/lib/businessAudit.ts');
  const { TOOLS } = await server.ssrLoadModule('/src/lib/tools.ts');
  assert.deepEqual(new Set(topics.flatMap((t) => t.products)), new Set(CALCS.map((c) => c.id)));
  assert.deepEqual(new Set(topics.flatMap((t) => t.tools)), new Set(TOOLS.map((t) => t.id)));
  const demo = demoSheet();
  const profile = localReview(demo.profile);
  assert.equal(profile.median, 186);
  assert.equal(profile.gaps, 2);
  assert.equal(profile.score, 33);
  assert.equal(localReview({ count: '0', peers: '0,10' }).score, null);
  assert.equal(localReview({ sample: '4', replies: '5' }).invalidReplies, true);
  assert.equal(
    localReview({ profile: 'ok', count: '11', peers: '7,9,13,16', sample: '4', replies: '4' }).score,
    100,
  );
  assert.deepEqual(auditPlan(blank(), []), []);
  assert.deepEqual(
    auditPlan(demo, profile.checks).map((t) => t.id),
    ['reviews', 'field'],
  );
  assert.equal(auditOutputs(demo).estimates.length, 2);
  assert.equal(auditOutputs(demo).estimates.find((c) => c.id === 'highlevel').net, '$423 per month');
  assert.equal(auditOutputs(demo).estimates.find((c) => c.id === 'quoteiq').net, '$440 per month');
  for (const calc of CALCS) {
    const inputs = Object.fromEntries(calc.fields.map((f) => [f.id, String(f.value)]));
    assert.equal(estimate(calc, {}), null);
    const report = estimate(calc, inputs);
    assert.ok(report, calc.id);
    const brief = {title: calc.name, question: calc.title, inputs: report.inputs.slice(0, 2).map(row => row.join(' ')), finding: 'Sample result', detail: 'Estimate'};
    for (const cut of [0, 1, 2]) {
      const reel = story(brief, cut);
      assert.ok(reel.lines.includes(brief.finding));
      assert.ok(reel.lines.some(line => line.includes(brief.inputs[0])));
      assert.ok(reel.lines.every(line => line.trim().length));
    }
    assert.equal(report.cases.length, 3);
    assert.doesNotMatch(JSON.stringify(report), /NaN|Infinity|undefined/);
  }
  console.log('Verified full audit catalogue, calculator reports and review comparisons.');
  const { model, readEstimate } = await server.ssrLoadModule('/src/lib/scenarios.ts');
  const { softwarePath, reviews } = await server.ssrLoadModule('/src/lib/buyer.ts');
  const { offerPages } = await server.ssrLoadModule('/src/lib/offerPages.ts');
  assert.equal(new Set(CALCS.map((c) => softwarePath(c.id))).size, CALCS.length);
  for (const calc of CALCS) {
    assert.ok(offerPages[calc.id]?.audience, calc.id);
    assert.ok(reviews[calc.id]?.formula, calc.id);
    assert.equal(calc.fields.length, new Set(calc.fields.map((f) => f.id)).size, calc.id);
    for (const key of ['min', 'value', 'max']) {
      const inputs = Object.fromEntries(calc.fields.map((f) => [f.id, f[key]]));
      const samples = [0, 1, 2].map((i) => calc.compute(model(calc, inputs, i).values));
      for (const sample of samples) {
        assert.ok(Number.isFinite(sample.month), calc.id);
        assert.doesNotMatch(JSON.stringify(sample.rows), /NaN|Infinity|undefined/, calc.id);
      }
      assert.ok(samples[0].month <= samples[1].month && samples[1].month <= samples[2].month, calc.id);
    }
  }
  const match = (profile, answers = {}, findings = []) =>
    auditPlan({ ...blank(), profile, answers }, findings).flatMap((t) => t.products);
  assert.equal(auditPlan(demo, profile.checks)[0].products[0], 'quoteiq');
  assert.deepEqual(match({ segment: 'trade', fieldStack: 'covered' }, { reviews: 'gap' }), []);
  assert.deepEqual(match({ segment: 'medical', staffing: 'gap' }), ['ataraxis']);
  assert.deepEqual(match({ segment: 'aesthetic', retention: 'gap' }), ['dermis']);
  assert.deepEqual(match({ segment: 'aesthetic', retention: 'covered' }, { clinic: 'gap' }), []);
  const advertiser = { segment: 'advertiser', permission: 'approved', abandonment: 'gap' };
  assert.deepEqual(match({ ...advertiser, tracking: 'hyros' }), ['hyros-air']);
  assert.deepEqual(match({ ...advertiser, tracking: 'pixel' }), ['hyros']);
  assert.deepEqual(match({ ...advertiser, tracking: 'pixel', permission: 'hold' }), []);
  assert.deepEqual(match({ ...advertiser, tracking: 'hyros', abandonment: 'covered' }), []);
  assert.deepEqual(
    match({ ...advertiser, tracking: 'pixel' }, {}, [
      { area: 'Technology', status: 'Observed', evidence: 'HYROS' },
    ]),
    ['hyros-air'],
  );
  const amount = (id, changes = {}) =>
    getCalc(id).compute({ ...defaultValues(getCalc(id)), ...changes }).month;
  assert.equal(amount('dermis', { repeat: 100 }), 0);
  assert.equal(amount('dermis', { patients: 100, adopt: 100, repeat: 50, conv: 10, value: 20 }), 100);
  assert.equal(amount('hyros-air', { reach: 0 }), 0);
  assert.equal(amount('hyros-air', { buyRate: 100 }), 0);
  assert.equal(defaultValues(getCalc('ataraxis')).vaCost, 1950);
  const calc = getCalc('highlevel');
  const values = defaultValues(calc);
  assert.equal(calc.compute(values).month, 2643);
  assert.equal(calc.compute({ ...values, margin: 0 }).month, 243);
  assert.equal(calc.compute({ ...values, closeRate: 100 }).month, 243);
  assert.equal(calc.compute({ ...values, tools: 0, leads: 0 }).month, -297);
  assert.equal(calc.compute({ ...values, tools: 0, value: 0 }).rows[6][1], 'Unreachable at this volume');
  const shared = readEstimate(calc, '#estimate=1&margin=110&tools=-1&currency=GBP&fx=0.8&scenario=2');
  assert.deepEqual(
    [shared.inputs.margin, shared.inputs.tools, shared.currency, shared.fx, shared.index],
    [100, 0, 'GBP', 0.8, 2],
  );
  console.log('Checked ' + CALCS.length + ' software calculators.');
} finally {
  await server.close();
}
