import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';

export default function AlertPanel({ alerts, onAcknowledge }) {
  return <div className="alert-list">{alerts.map(alert => <div className="alert-row" key={alert.id}>
    <div className={`alert-symbol ${alert.severity.toLowerCase()}`}><AlertTriangle size={17}/></div>
    <div className="alert-copy"><b>{alert.title}</b><small>{alert.source} · {alert.time}</small></div>
    <span className={`pill ${alert.severity.toLowerCase()}`}>{alert.severity}</span>
    <button className="ack-button" disabled={alert.acknowledged} onClick={() => onAcknowledge(alert.id)}>{alert.acknowledged ? <><Check size={14}/> Acked</> : 'Acknowledge'}</button>
  </div>)}</div>;
}
