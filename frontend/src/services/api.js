import { seedAlerts, seedIncidents, seedMetrics } from '../data.js';
import {
  loadThresholds,
  saveThresholds
} from './preferences.js';

const demo = import.meta.env.VITE_DEMO_MODE !== 'false';

const urls = {
  metrics: import.meta.env.VITE_METRICS_API_URL,
  incidents: import.meta.env.VITE_INCIDENTS_API_URL,
  alerts: import.meta.env.VITE_ALERTS_API_URL,
  recovery: import.meta.env.VITE_RECOVERY_API_URL,
  settings: import.meta.env.VITE_SETTINGS_API_URL
};

async function request(url, options = {}, accessToken) {
  if (!url) {
    throw new Error('API URL is not configured.');
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  return response.json();
}

export async function getDashboardData() {
  if (demo) {
    return {
      metrics: seedMetrics,
      incidents: seedIncidents,
      alerts: seedAlerts,
      demo: true
    };
  }

  const [metrics, incidents, alerts] = await Promise.all([
    request(urls.metrics),
    request(urls.incidents),
    request(urls.alerts)
  ]);

  return {
    metrics: metrics.metrics || [],
    incidents: incidents.incidents || [],
    alerts: alerts.alerts || [],
    demo: false
  };
}

export async function updateIncident(id, status) {
  if (demo) {
    return { ok: true, incident: { id, status } };
  }

  return request(urls.recovery, {
    method: 'POST',
    body: JSON.stringify({
      incidentId: id,
      status,
      note: `Status changed to ${status}`
    })
  });
}

export async function acknowledgeAlert(id) {
  if (demo) {
    return { ok: true, alertId: id };
  }

  return request(urls.alerts, {
    method: 'POST',
    body: JSON.stringify({
      alertId: id,
      acknowledged: true
    })
  });
}

export async function getWorkspaceSettings(accessToken) {
  if (demo) {
    return {
      thresholds: loadThresholds(),
      updatedAt: null,
      source: 'browser'
    };
  }

  if (!accessToken) {
    throw new Error(
      'Authenticated API Gateway access is required for workspace settings.'
    );
  }

  return request(urls.settings, {}, accessToken);
}

export async function saveWorkspaceSettings(thresholds, accessToken) {
  if (demo) {
    return {
      ok: true,
      thresholds: saveThresholds(thresholds),
      updatedAt: new Date().toISOString(),
      source: 'browser'
    };
  }

  if (!accessToken) {
    throw new Error(
      'Authenticated API Gateway access is required for workspace settings.'
    );
  }

  return request(
    urls.settings,
    {
      method: 'PUT',
      body: JSON.stringify({ thresholds })
    },
    accessToken
  );
}
