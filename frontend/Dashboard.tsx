import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../auth/api";
import { Coin } from "../components/Coin";
import { Topo } from "../components/Topo";
import { Cites, DemoChip, StatusBadge, Timeline } from "../components/ui";
import { EDGES, FINDINGS, OBS, SIM, SITES, SUGGEST, conf, verify } from "../data/demo";
import { useWorkspace } from "../state/Workspace";

export function Dashboard() {
  const ws = useWorkspace();
  const [saved, setSaved] = useState(0);
  useEffect(() => { api<unknown[]>("/api/investigations").then(r => setSaved(r.length)).catch(() => {}); }, []);
  const f1 = FINDINGS[0], f4 = FINDINGS[3];
  const v4 = verify(f4, ws.inv.findings.F4.extra, ws.sources);
  const stats: [number, string][] = [[saved + 1, "Investigations"], [1, "Artifacts analyzed"], [ws.sources.length, "Sources retrieved"], [EDGES.length, "Evidence relationships"], [saved, "Saved investigations"]];
  return (
    <>
      <section className="hero">
        <Topo seed={1} />
        <div>
          <h1>Explore. Analyze. Discover.<br />Preserve History with AI.</h1>
          <p>Bring an artifact, inscription or site. Agents gather evidence, show their sources, and leave every conclusion for you to judge.</p>
          <div className="quick">
            <Link className="btn light" to="/artifact">Analyze Artifact</Link>
            <Link className="btn ghost" to="/inscription">Decode Inscription</Link>
            <Link className="btn ghost" to="/sites">Explore Sites</Link>
            <Link className="btn ghost" to="/assistant">Ask Research Assistant</Link>
          </div>
        </div>
        <div className="plate"><Coin /><small>Specimen plate (Demo Data)</small></div>
      </section>
      <div className="strip">{stats.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
      <div className="two">
        <section className="card">
          <div className="between"><h3>Current investigation</h3><div className="rowg"><DemoChip /><span className="chip ai">Researcher verification required</span></div></div>
          <div className="cur">
            <div className="thumb">{ws.inv.image ? <img alt="Uploaded artifact" src={ws.inv.image} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <Coin />}</div>
            <div>
              <h3>{ws.inv.title}</h3>
              <p className="small muted nm">Possible identification: <b>Possible coin classification</b>. Confidence: <b>{conf(f1.conf)}</b></p>
              <p className="small">{["O1", "O2", "O3", "O4"].map(o => OBS[o]).join("; ")}.</p>
              <div className="rowg">{SIM.map(s => <span key={s.id} className="mini"><Coin v={s.v} /></span>)}<span className="small muted">{SIM.length} visually similar samples</span></div>
              <div className="rowg" style={{ margin: "8px 0" }}>{SITES.slice(0, 2).map(s => <Link key={s.id} className="chip" to={`/sites?s=${s.id}`}>{s.name}</Link>)}<span className="small">{ws.sources.length} retrieved documents <Cites ids={["S1", "S2", "S3"]} /></span></div>
              <div className="rowg"><StatusBadge s={v4.status} /><span className="small muted">{f4.title}</span></div>
              <div className="rowg" style={{ marginTop: 10 }}><Link className="btn" to="/artifact">Open investigation</Link><Link className="btn sec" to="/evidence">View evidence</Link></div>
            </div>
          </div>
          <div className="sect"><h4>Timeline (relative, no calendar dates asserted)</h4><Timeline /></div>
        </section>
        <section className="card">
          <h3>Research Assistant</h3>
          <p className="muted small">Ask a question. The assistant calls tools and cites the sources it used.</p>
          <ul className="plain">{SUGGEST.slice(0, 5).map(q => <li key={q}><Link className="btn sec sugg" to={`/assistant?q=${encodeURIComponent(q)}`}>{q}</Link></li>)}</ul>
        </section>
      </div>
    </>
  );
}
