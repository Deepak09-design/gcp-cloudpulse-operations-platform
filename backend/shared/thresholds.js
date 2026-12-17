'use strict';

const DEFAULT_THRESHOLDS = Object.freeze({
  cpu: 85,
  memory: 80,
  latency: 300,
  errors: 5
});

const LIMITS = Object.freeze({
  cpu: 100,
  memory: 100,
  latency: 2000,
  errors: 100
});

function validateThresholds(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, error: 'thresholds must be an object' };
  }

  const thresholds = {};

  for (const key of Object.keys(DEFAULT_THRESHOLDS)) {
    const value = input[key];

    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < 1 ||
      value > LIMITS[key]
    ) {
      return {
        valid: false,
        error: `${key} must be an integer between 1 and ${LIMITS[key]}`
      };
    }

    thresholds[key] = value;
  }

  return { valid: true, thresholds };
}

module.exports = {
  DEFAULT_THRESHOLDS,
  validateThresholds
};
