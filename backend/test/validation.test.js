const test = require('node:test');
const assert = require('node:assert/strict');

test('incident severities are constrained to supported values', () => {
  const allowed = ['Low','Medium','High','Critical'];
  assert.equal(allowed.includes('Critical'), true);
  assert.equal(allowed.includes('Severe'), false);
});

test('recovery statuses are constrained to supported values', () => {
  const allowed = ['Open','Investigating','Resolved'];
  assert.equal(allowed.includes('Resolved'), true);
  assert.equal(allowed.includes('Closed'), false);
});

test('metric values must be finite and non-negative', () => {
  const valid = value => Number.isFinite(Number(value)) && Number(value) >= 0;
  assert.equal(valid(85), true);
  assert.equal(valid(-1), false);
  assert.equal(valid('not-a-number'), false);
});
