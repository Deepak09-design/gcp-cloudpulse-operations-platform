const now = Date.now();
export const seedMetrics = [
  { time: '09:00', cpu: 34, memory: 48, latency: 112, errors: 1 },
  { time: '10:00', cpu: 42, memory: 51, latency: 124, errors: 2 },
  { time: '11:00', cpu: 39, memory: 53, latency: 118, errors: 1 },
  { time: '12:00', cpu: 58, memory: 57, latency: 168, errors: 4 },
  { time: '13:00', cpu: 71, memory: 62, latency: 242, errors: 8 },
  { time: '14:00', cpu: 88, memory: 69, latency: 410, errors: 19 },
  { time: '15:00', cpu: 63, memory: 65, latency: 205, errors: 5 },
  { time: '16:00', cpu: 46, memory: 59, latency: 142, errors: 2 }
];

export const seedIncidents = [
  { id: 'INC-1042', title: 'Elevated API latency', service: 'API Gateway', severity: 'High', status: 'Investigating', createdAt: new Date(now - 18 * 60000).toISOString(), description: 'P95 latency exceeded the 300 ms threshold.' },
  { id: 'INC-1041', title: 'Worker error-rate spike', service: 'Order Worker', severity: 'Critical', status: 'Open', createdAt: new Date(now - 52 * 60000).toISOString(), description: 'Application error rate exceeded 5%.' },
  { id: 'INC-1039', title: 'Memory pressure warning', service: 'Metrics API', severity: 'Medium', status: 'Resolved', createdAt: new Date(now - 3 * 3600000).toISOString(), description: 'Memory usage returned below 75%.' }
];

export const seedAlerts = [
  { id: 'ALT-208', title: 'CPU utilization above 85%', source: 'Metrics API', severity: 'Critical', time: '2 min ago', acknowledged: false },
  { id: 'ALT-207', title: 'API latency above 300 ms', source: 'API Gateway', severity: 'High', time: '8 min ago', acknowledged: false },
  { id: 'ALT-206', title: 'Memory utilization above 65%', source: 'Worker', severity: 'Medium', time: '21 min ago', acknowledged: true }
];
