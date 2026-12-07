import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { DISCLAIMER, NODES, SIM, SITES } from "../data/demo";
import { applyTheme, getTheme } from "../state/theme";
import { useWorkspace, WorkspaceProvider } from "../state/Workspace";

const NAV: [string, string][] = [
  ["/", "Dashboard"], ["/artifact", "Analyze Artifact"], ["/inscription", "Analyze Inscription"],
  ["/sites", "Site Analysis"], ["/assistant", "Research Assistant"], ["/graph", "Knowledge Graph"],
  ["/evidence", "Evidence Explorer"], ["/sources", "Research Papers / Sources"],
  ["/saved", "Saved Investigations"], ["/reports", "Generated Reports"], ["/settings", "Settings"],
];

function GlobalSearch() {
  const ws = useWorkspace(); const nav = useNavigate();
  const [q, setQ] = useState(""); const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  const t = q.trim().toLowerCase();
  const r: { type: string; label: string; sub: string; to: string }[] = [];
  if (t) {
    SIM.forEach(s => { if (`${s.name} ${s.site} ${s.coll}`.toLowerCase().includes(t)) r.push({ type: "Artifact", label: s.name, sub: s.coll, to: "/artifact" }); });
    SITES.forEach(s => { if (`${s.name} ${s.type}`.toLowerCase().includes(t)) r.push({ type: "Site", label: s.name, sub: s.type, to: `/sites?s=${s.id}` }); });
    NODES.forEach(n => { if (`${n.l} ${n.t}`.toLowerCase().includes(t)) r.push({ type: n.t, label: n.l, sub: "Knowledge graph", to: "/graph" }); });
    ws.sources.forEach(s => { if (`${s.title} ${s.tags.join(" ")}`.toLowerCase().includes(t)) r.push({ type: "Source", label: s.title, sub: s.kind, to: `/sources?hl=${s.id}` }); });
    if (/script|inscri|text/.test(t)) r.push({ type: "Tool", label: "Analyze Inscription", sub: "Script and text analysis", to: "/inscription" });
  }
  return (
    <div className="search" ref={box}>
      <input type="search" placeholder="Search artifacts, sites, dynasties, scripts..." aria-label="Search" value={q} onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }} />
      {open && t && (
        <div className="drop">
          {r.length ? r.slice(0, 8).map((x, i) => <button key={i} onClick={() => { setOpen(false); setQ(""); nav(x.to); }}><b className="small">{x.label}</b><div className="xs muted">{x.type} · {x.sub}</div></button>)
            : <div className="small" style={{ padding: 12 }}>No match in the available knowledge base.</div>}
        </div>
      )}
    </div>
  );
}

function Inner() {
  const { user, logout } = useAuth();
  useEffect(() => { applyTheme(getTheme()); }, []);
  return (
    <div className="app">
      <aside className="side">
        <div className="logo"><span className="mark" aria-hidden="true" /><b>ArchaeoAI</b></div>
        <nav aria-label="Main">
          {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>{label}</NavLink>)}
        </nav>
      </aside>
      <div className="main">
        <header className="top">
          <GlobalSearch />
          <div className="who">
            {user?.picture && <img src={user.picture} alt="" width={32} height={32} referrerPolicy="no-referrer" />}
            <span className="pname">{user?.name || user?.email}</span>
            <button className="btn sec" onClick={logout}>Sign out</button>
          </div>
        </header>
        <main className="content">
          <div className="note" role="note">{DISCLAIMER} Results use <b>Demo Data</b> and demo AI providers.</div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function Shell() {
  const { user } = useAuth();
  return <WorkspaceProvider userId={user!.id}><Inner /></WorkspaceProvider>;
}
