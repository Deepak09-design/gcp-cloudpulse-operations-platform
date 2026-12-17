function sampleMetrics() {
  const values = [
    { cpu: 34, memory: 48, latency: 112, errors: 1 },
    { cpu: 42, memory: 51, latency: 124, errors: 2 },
    { cpu: 39, memory: 53, latency: 118, errors: 1 },
    { cpu: 58, memory: 57, latency: 168, errors: 4 },
    { cpu: 71, memory: 62, latency: 242, errors: 8 },
    { cpu: 88, memory: 69, latency: 410, errors: 19 },
    { cpu: 63, memory: 65, latency: 205, errors: 5 },
    { cpu: 46, memory: 59, latency: 142, errors: 2 }
  ];
  return values.map((v, i) => ({ ...v, time: `${String(9 + i).padStart(2, '0')}:00`, recordedAt: new Date(Date.now() - (7-i)*3600000).toISOString() }));
}
module.exports = { sampleMetrics };
