import React from 'react';
import { Search, Bell, CircleHelp } from 'lucide-react';

export default function Navbar({ title, demo }) {
  return <header className="topbar">
    <div><div className="breadcrumb">Workspace / <b>{title}</b></div><h1>{title}</h1></div>
    <div className="top-actions">
      {demo && <span className="demo-pill"><i/> DEMO DATA</span>}
      <button className="icon-button" aria-label="Search"><Search size={18}/></button>
      <button className="icon-button" aria-label="Help"><CircleHelp size={18}/></button>
      <button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button>
      <div className="avatar">DG</div>
    </div>
  </header>;
}
