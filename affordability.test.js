// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const { calculate } = require('./affordability.js');

const base = { residency: 'resident', monthlyIncome: 20000, monthlyDebt: 0, years: 25 };

test('salary-based numbers match a typical public calculator (resident, AED 20k/month)', () => {
  const r = calculate({ ...base, cashToday: 1e9 });
  assert.strictEqual(r.income.maxPayment, 10000);
  assert.strictEqual(r.income.maxLoan, 1491500);
  assert.strictEqual(Math.round(r.income.price), 1754706);
  assert.strictEqual(Math.round(r.income.upfront), 359715);
});

test('non-resident: higher headline price, much higher cash needed', () => {
  const r = calculate({ ...base, residency: 'nonResident', cashToday: 1e9 });
  assert.strictEqual(Math.round(r.income.price), 1988667);
  assert.ok(Math.abs(r.income.upfront - 606544) <= 1); // public calculator rounds each line
});

test('cash becomes the limit when savings are short', () => {
  const r = calculate({ ...base, cashToday: 200000, monthlySavings: 5000 });
  assert.strictEqual(r.realistic.limitedBy, 'cash');
  assert.ok(r.realistic.price < r.income.price);
  assert.strictEqual(Math.round(r.realistic.upfront), 200000);
  assert.strictEqual(Math.round(r.gap.cash), 159715);
  assert.strictEqual(r.gap.monthsToClose, 32);
});

test('income stays the limit when savings are enough', () => {
  const r = calculate({ ...base, cashToday: 500000 });
  assert.strictEqual(r.realistic.limitedBy, 'income');
  assert.strictEqual(r.gap.cash, 0);
  assert.strictEqual(r.gap.monthsToClose, 0);
});

test('existing debt lowers the salary-based number', () => {
  const r = calculate({ ...base, monthlyDebt: 3000, cashToday: 1e9 });
  assert.strictEqual(r.income.maxPayment, 7000);
  assert.ok(r.income.price < 1754706);
});

test('no savings rate gives null months instead of a fake number', () => {
  const r = calculate({ ...base, cashToday: 100000 });
  assert.strictEqual(r.gap.monthsToClose, null);
});
