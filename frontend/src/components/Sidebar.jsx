import React from 'react';
import { Activity, Bell, LayoutDashboard, Settings, ShieldAlert, Cloud } from 'lucide-react';

const items = [
  ['Overview', LayoutDashboard], ['Monitoring', Activity],
  ['Incidents', ShieldAlert], ['Alerts', Bell], ['Settings', Settings]
];

export default function Sidebar({ active, onChange }) {
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark"><Cloud size={21}/></span><span>cloud<span className="brand-accent">pulse</span></span></div>
    <div className="workspace-label">WORKSPACE</div>
    <nav>{items.map(([name, Icon]) => <button key={name} className={`nav-item ${active === name ? 'active' : ''}`} onClick={() => onChange(name)}><Icon size={18}/>{name}</button>)}</nav>
    <div className="sidebar-bottom"><div className="status-dot"></div><div><b>All systems operational</b><small>Last checked just now</small></div></div>
  </aside>;
}
