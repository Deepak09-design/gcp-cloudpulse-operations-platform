const STORAGE_KEY = 'cloudpulse.monitoring-thresholds.v1';

export const DEFAULT_THRESHOLDS = Object.freeze({
  cpu: 85,
  memory: 80,
  latency: 300,
  errors: 5
});

const LIMITS = {
  cpu: 100,
  memory: 100,
  latency: 2000,
  errors: 100
};

function normalizeThresholds(input = {}) {
  const result = {};

  for (const key of Object.keys(DEFAULT_THRESHOLDS)) {
    const value = Number(input[key]);

    result[key] = Number.isFinite(value)
      ? Math.min(LIMITS[key], Math.max(1, Math.round(value)))
      : DEFAULT_THRESHOLDS[key];
  }

  return result;
}

export function loadThresholds() {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_THRESHOLDS };
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    return stored
      ? normalizeThresholds(JSON.parse(stored))
      : { ...DEFAULT_THRESHOLDS };
  } catch {
    return { ...DEFAULT_THRESHOLDS };
  }
}

export function saveThresholds(thresholds) {
  if (typeof window === 'undefined') {
    throw new Error('Browser storage is unavailable.');
  }

  const normalized = normalizeThresholds(thresholds);

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(normalized)
  );

  return normalized;
}

export function evaluateThresholdAlerts(
  metrics,
  thresholds,
  acknowledgedIds = []
) {
  const latest = metrics?.[metrics.length - 1];

  if (!latest) return [];

  const rules = [
    {
      key: 'cpu',
      metric: 'cpu',
      label: 'CPU utilization',
      unit: '%'
    },
    {
      key: 'memory',
      metric: 'memory',
      label: 'Memory utilization',
      unit: '%'
    },
    {
      key: 'latency',
      metric: 'latency',
      label: 'API latency',
      unit: ' ms'
    },
    {
      key: 'errors',
      metric: 'errors',
      label: 'Application errors',
      unit: ''
    }
  ];

  const acknowledged = new Set(acknowledgedIds);

  return rules
    .filter(rule => {
      const currentValue = Number(latest[rule.metric]);
      const threshold = Number(thresholds[rule.key]);

      return (
        Number.isFinite(currentValue) &&
        Number.isFinite(threshold) &&
        currentValue > threshold
      );
    })
    .map(rule => {
      const id = `THR-${rule.key.toUpperCase()}`;

      return {
        id,
        title: `${rule.label} above ${thresholds[rule.key]}${rule.unit}`,
        source: 'Local threshold rule',
        severity: 'High',
        time: `Latest sample (${latest.time || 'current'})`,
        acknowledged: acknowledged.has(id)
      };
    });
}
