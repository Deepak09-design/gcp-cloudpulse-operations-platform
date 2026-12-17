import React from 'react';

export default function MetricCard({ label, value, unit, change, icon: Icon, tone = 'blue' }) {
  return <article className="metric-card">
    <div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={18} /></span></div>
    <div className="metric-value">{value}<small>{unit}</small></div>
    <div className="metric-change">{change}</div>
  </article>;
}
