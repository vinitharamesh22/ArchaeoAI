import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Cites, DemoChip, PageHead, SimCard } from "../components/ui";
import { NO_SUPPORT, SIM, SITES } from "../data/demo";
import { useWorkspace } from "../state/Workspace";

function contours() {
  const out: string[] = [];
  for (let r = 40; r < 420; r += 36) {
    let d = "";
    for (let a = 0; a <= 48; a++) { const t = (a / 48) * Math.PI * 2; const k = 1 + 0.12 * Math.sin(t * 3 + r / 60) + 0.07 * Math.sin(t * 5); d += `${a ? "L" : "M"}${(330 + Math.cos(t) * r * 1.3 * k).toFixed(1)} ${(170 + Math.sin(t) * r * 0.75 * k).toFixed(1)}`; }
    out.push(d + "Z");
  }
  return out;
}
const CONT = contours();

export function SitesPage() {
  const ws = useWorkspace();
  const [params, setParams] = useSearchParams();
  const cur = SITES.find(s => s.id === params.get("s")) ?? SITES[0];
  const [name, setName] = useState(""); const [lat, setLat] = useState(""); const [lon, setLon] = useState(""); const [err, setErr] = useState("");
  const arts = cur.art.map(id => SIM.find(s => s.id === id)!).filter(Boolean);

  function add(e: FormEvent) {
    e.preventDefault();
    const la = Number(lat), lo = Number(lon);
    if (!name.trim()) return setErr("Enter a site name.");
    if (lat.trim() === "" || lon.trim() === "" || Number.isNaN(la) || Number.isNaN(lo)) return setErr("Latitude and longitude must be numbers, for example 12.3052 and 76.6552.");
    if (la < -90 || la > 90) return setErr("Latitude must be between -90 and 90.");
    if (lo < -180 || lo > 180) return setErr("Longitude must be between -180 and 180.");
    ws.addSite({ name: name.trim(), lat: la, lon: lo }); setName(""); setLat(""); setLon(""); setErr("");
  }
  const u = ws.userSites;
  const mnA = Math.min(...u.map(s => s.lat)), mxA = Math.max(...u.map(s => s.lat)), mnO = Math.min(...u.map(s => s.lon)), mxO = Math.max(...u.map(s => s.lon));
  const rA = mxA - mnA || 1, rO = mxO - mnO || 1;

  return (
    <>
      <PageHead title="Site Analysis" text="Relate sites to artifacts and sources. Satellite analysis plugs in later through the same provider interface." extra={<DemoChip />} />
      <div className="two">
        <div className="card">
          <svg viewBox="0 0 600 340" style={{ width: "100%", background: "var(--paper2)", borderRadius: 8 }} role="img" aria-label="Schematic site map">
            {CONT.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--line)" />)}
            <path d="M20 300C120 240 200 330 330 280S520 300 590 250" fill="none" stroke="var(--teal)" strokeWidth="3" opacity=".5" />
            {SITES.map(s => (
              <g key={s.id} className="gnode" tabIndex={0} role="button" aria-label={s.name} onClick={() => setParams({ s: s.id })} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") setParams({ s: s.id }); }}>
                <circle cx={s.x} cy={s.y} r={s.id === cur.id ? 13 : 9} fill={s.id === cur.id ? "var(--terra)" : "var(--gold)"} stroke="var(--ink)" strokeWidth="1.5" />
                <text x={s.x + 16} y={s.y + 4} fontSize="13" fill="var(--ink)">{s.name}</text>
              </g>
            ))}
            <text x="12" y="330" fontSize="11" fill="var(--muted)">Schematic positions, not real coordinates (Demo Data)</text>
          </svg>
          <div className="sect">
            <h3>{cur.name}</h3>
            <p className="small">{cur.type}. {cur.desc}</p>
            <div className="kv"><dt>Linked artifacts</dt><dd>{arts.length ? <div className="simgrid">{arts.map(s => <SimCard key={s.id} s={s} />)}</div> : <>None recorded. {NO_SUPPORT}</>}</dd></div>
            <div className="kv"><dt>Sources</dt><dd><Cites ids={cur.src} /></dd></div>
            <Link className="btn sec sm" to="/graph">Show in knowledge graph</Link>
          </div>
        </div>
        <div className="stack" style={{ alignContent: "start" }}>
          <div className="card">
            <h3>Add a site by coordinates</h3>
            <form onSubmit={add} noValidate>
              <label>Name<input type="text" value={name} onChange={e => setName(e.target.value)} /></label>
              <div className="two eq" style={{ gap: 8 }}>
                <label>Latitude<input type="text" inputMode="decimal" placeholder="-90 to 90" value={lat} onChange={e => setLat(e.target.value)} /></label>
                <label>Longitude<input type="text" inputMode="decimal" placeholder="-180 to 180" value={lon} onChange={e => setLon(e.target.value)} /></label>
              </div>
              {err && <div className="warn" role="alert">{err}</div>}
              <div><button className="btn" type="submit">Add site</button></div>
            </form>
            {u.length > 0 && (
              <div className="sect">
                <h4>Your sites</h4>
                <ul className="plain small">{u.map((s, i) => <li key={i} className="between"><span><b>{s.name}</b> · {s.lat.toFixed(4)}, {s.lon.toFixed(4)}</span><button className="btn sec sm" onClick={() => ws.removeSite(i)}>Remove</button></li>)}</ul>
                <svg viewBox="0 0 300 160" style={{ width: "100%", marginTop: 8, background: "var(--paper2)", borderRadius: 6 }} role="img" aria-label="Your sites plotted to scale">
                  {u.map((s, i) => { const x = 20 + ((s.lon - mnO) / rO) * 260, y = 140 - ((s.lat - mnA) / rA) * 120; return <g key={i}><circle cx={x} cy={y} r="5" fill="var(--terra)" /><text x={x + 8} y={y + 4} fontSize="10" fill="var(--ink)">{s.name}</text></g>; })}
                </svg>
                <div className="xs muted">Relative plot of your sites, scaled to their own extent.</div>
              </div>
            )}
          </div>
          <div className="card">
            <h3>Imagery and excavation data</h3>
            <div className="rowg"><span className="chip">Site photos: planned</span><span className="chip">Satellite imagery: planned</span><span className="chip">Excavation data: planned</span></div>
            <p className="small muted">Not enabled in the MVP. The backend exposes a GeoProvider interface so they can be added without redesign.</p>
          </div>
        </div>
      </div>
    </>
  );
}
