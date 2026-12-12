import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});
try {
  const { CALCS, getCalc, defaultValues } = await server.ssrLoadModule('/src/lib/calculators/index.ts');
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
