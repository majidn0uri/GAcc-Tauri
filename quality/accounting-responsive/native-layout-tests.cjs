const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
(async () => {
  const source = fs.readFileSync(path.join(__dirname, '../../web/src/lib/adaptive-layout-policy.ts'), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022 } }).outputText;
  const policy = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  const vectors = JSON.parse(fs.readFileSync(path.join(__dirname, 'native-layout-vectors.json')));
  for (const v of vectors.widths) {
    assert.equal(policy.layoutMode(v.width), v.mode);
    assert.equal(policy.fieldColumns(v.width), v.columns);
  }
  for (const v of vectors.fits) {
    const fit = policy.fitInitialWindow(v.width, v.height, v.workWidth, v.workHeight, v.minWidth, v.minHeight);
    assert.deepEqual(fit, v.expected);
    assert(fit.width <= v.workWidth && fit.height <= v.workHeight);
  }
  for (const bad of [-1, NaN, -Infinity]) {
    assert.throws(() => policy.layoutMode(bad));
    assert.throws(() => policy.fieldColumns(bad));
    assert.throws(() => policy.fitInitialWindow(1280, 800, bad, 800, 1024, 640));
  }
  assert.throws(() => policy.fitInitialWindow(1280, 800, 0, 0, 1024, 640));
  assert.throws(() => policy.layoutMode(Infinity));
  assert.equal(policy.fieldColumns(Infinity), 1);
  for (let width = 1; width <= 4096; width += 7) {
    const fit = policy.fitInitialWindow(1280, 800, width, 700, 1024, 640);
    assert(fit.width <= width && fit.minWidth <= fit.width);
  }
  const result = { implementation: 'typescript', widthVectors: vectors.widths.length, workAreaVectors: vectors.fits.length, sweepCases: 586, invalidInputChecks: true, nativeRuntime: 'not-run', passed: true };
  fs.writeFileSync(path.join(__dirname, 'phase6-policy-results.json'), JSON.stringify(result, null, 2));
  console.log(result);
})();
