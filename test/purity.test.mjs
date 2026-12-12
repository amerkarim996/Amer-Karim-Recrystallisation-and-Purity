import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const R = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('seven grams back from ten is seventy per cent', () => {
  const r = R.recovery(10, 7);
  near(r.percent, 70);
  near(r.lost, 3);
});

test('everything back is a hundred per cent and nothing lost', () => {
  const r = R.recovery(5, 5);
  near(r.percent, 100);
  near(r.lost, 0);
});

test('the least hot solvent from the hot solubility', () => {
  const r = R.solventAndYield(10, 5, 0.5);
  near(r.volumeMl, 200);
  near(r.lostInMotherLiquor, 1);
  near(r.recovered, 9);
  near(r.percentRecovery, 90);
});

test('a bigger difference between hot and cold recovers more', () => {
  const good = R.solventAndYield(10, 5, 0.1);
  const poor = R.solventAndYield(10, 5, 2);
  assert.ok(good.percentRecovery > poor.percentRecovery);
  near(poor.percentRecovery, 60);
});

test('more solid needs proportionally more solvent', () => {
  near(R.solventAndYield(20, 5, 0.5).volumeMl, 400);
});

test('a narrow range near the literature value is a pure sample', () => {
  const r = R.meltingPoint(121, 123, 122);
  near(r.width, 2);
  near(r.difference, 1);
  assert.equal(r.pure, true);
  assert.match(r.verdict, /تبدو نقية/);
});

test('a wide range is called impure even when the middle is right', () => {
  const r = R.meltingPoint(112, 120, 122);
  near(r.width, 8);
  assert.equal(r.pure, false);
  assert.match(r.verdict, /المدى واسع/);
});

test('a range far from the literature value is called impure', () => {
  const r = R.meltingPoint(100, 101, 122);
  assert.equal(r.pure, false);
  assert.match(r.verdict, /بعيدة عن المرجع/);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => R.recovery(0, 1), /كتلة المادة الخام لازم يكون أكبر من صفر/);
  assert.throws(() => R.recovery(10, 11), /كتلة البلورات أكبر من الكتلة الخام/);
  assert.throws(() => R.recovery(10, -1), /موجب أو صفر/);
  assert.throws(() => R.solventAndYield(10, 0.5, 2), /في البارد لازم تكون أقل من الساخن/);
  assert.throws(() => R.solventAndYield(0, 5, 0.5), /كتلة المادة لازم يكون أكبر من صفر/);
  assert.throws(() => R.meltingPoint(130, 120, 122), /آخر درجة انصهار لازم تكون أكبر/);
  assert.throws(() => R.meltingPoint(-5, 3, 122), /بين صفر و 400/);
  assert.throws(() => R.meltingPoint(121, 123, 0), /درجة الانصهار المرجعية لازم يكون أكبر من صفر/);
  assert.throws(() => R.recovery('10', 7), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Recrystallisation.recovery, 'function');
  near(sandbox.Recrystallisation.recovery(10, 7).percent, 70);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not work the yield out itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Recrystallisation\.recovery/);
  assert.match(page, /Recrystallisation\.solventAndYield/);
  assert.match(page, /Recrystallisation\.meltingPoint/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /\/\s*100\b/);
});
