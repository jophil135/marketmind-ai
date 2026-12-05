import React from "react";
import { Activity, BarChart3, BrainCircuit, Newspaper, ShieldAlert, FileText, History, LayoutDashboard, X } from "lucide-react";

const items = [
  ["Overview", LayoutDashboard], ["Markets", BarChart3], ["AI Analysis", BrainCircuit],
  ["News Intelligence", Newspaper], ["Historical Data", History], ["Risk Intelligence", ShieldAlert], ["Reports", FileText]
];

export default function Sidebar({ active, onChange, open, onClose }) {
  return <>
    <div className={`mobile-scrim ${open ? "show" : ""}`} onClick={onClose} />
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand-row">
        <div className="brand-mark"><Activity size={19} /></div>
        <div><div className="brand-name">MARKETMIND<span> AI</span></div><div className="brand-sub">CRYPTO INTELLIGENCE</div></div>
        <button className="icon-button sidebar-close" onClick={onClose} aria-label="Close menu"><X size={18}/></button>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav">
        {items.map(([name, Icon]) => <button key={name} onClick={() => { onChange(name); onClose(); }} className={`nav-item ${active === name ? "active" : ""}`}>
          <Icon size={17}/><span>{name}</span>{name === "AI Analysis" && <i className="nav-dot"/>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="system-card">
          <div className="system-head"><span className="status-pulse"/> DATA SYSTEM</div>
          <strong>Operational</strong>
          <small>Public market feeds</small>
        </div>
        <div className="sidebar-foot">MARKETMIND AI <span>v1.0.0</span></div>
      </div>
    </aside>
  </>;
}
