'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  DEFAULT_THRESHOLDS,
  validateThresholds
} = require('../shared/thresholds');

test('default thresholds are valid', () => {
  const result = validateThresholds(DEFAULT_THRESHOLDS);

  assert.equal(result.valid, true);
  assert.deepEqual(result.thresholds, DEFAULT_THRESHOLDS);
});

test('valid custom thresholds are accepted', () => {
  const result = validateThresholds({
    cpu: 75,
    memory: 80,
    latency: 500,
    errors: 10
  });

  assert.equal(result.valid, true);
  assert.equal(result.thresholds.cpu, 75);
});

test('incomplete thresholds are rejected', () => {
  const result = validateThresholds({
    cpu: 75,
    memory: 80
  });

  assert.equal(result.valid, false);
});

test('out-of-range thresholds are rejected', () => {
  const result = validateThresholds({
    cpu: 101,
    memory: 80,
    latency: 300,
    errors: 5
  });

  assert.equal(result.valid, false);
});

test('decimal and string thresholds are rejected', () => {
  assert.equal(validateThresholds({
    cpu: 85.5, memory: 80, latency: 300, errors: 5
  }).valid, false);

  assert.equal(validateThresholds({
    cpu: '85', memory: 80, latency: 300, errors: 5
  }).valid, false);
});

test('non-object thresholds are rejected', () => {
  assert.equal(validateThresholds(null).valid, false);
  assert.equal(validateThresholds([]).valid, false);
});
