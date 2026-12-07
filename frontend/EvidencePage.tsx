import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FindingCard } from "../components/FindingCard";
import { DemoChip, KindTag, Meter, PageHead, SimCard, StatusBadge, Timeline } from "../components/ui";
import { FINDINGS, NO_SUPPORT, OBS, SIM, conf, findingById, verify } from "../data/demo";
import { useWorkspace } from "../state/Workspace";

export function EvidencePage() {
  const ws = useWorkspace();
  const [params, setParams] = useSearchParams();
  const f = findingById(params.get("f") && FINDINGS.some(x => x.id === params.get("f")) ? params.get("f")! : "F4");
  const st = ws.inv.findings[f.id];
  const v = verify(f, st.extra, ws.sources);
  const [pick, setPick] = useState("");
  const addable = ws.sources.filter(s => !v.sources.includes(s.id));
  return (
    <>
      <PageHead title="Evidence Explorer" text="See why a finding has its status: features, similar items, sources, sites, and anything that conflicts." extra={<DemoChip />} />
      <div className="split">
        <div className="pick" role="group" aria-label="Findings">
          {FINDINGS.map(x => <button key={x.id} aria-pressed={x.id === f.id} onClick={() => setParams({ f: x.id })}><div className="small"><b>{x.title}</b></div><StatusBadge s={verify(x, ws.inv.findings[x.id].extra, ws.sources).status} /></button>)}
        </div>
        <div className="stack">
          <div className="card insight">
            <div className="between"><h3>{f.title}</h3><StatusBadge s={v.status} /></div>
            <div className="rowg"><KindTag k={f.kind} /><Meter c={f.conf} /><span className="small muted">Confidence: {conf(f.conf)}</span><span className="chip ai">Researcher verification required</span></div>
            <p className="small">{st.edit || f.text}</p>
            <h4>Why this status</h4>
            <ul className="bul small"><li>Proposed: {f.proposed.toLowerCase()}. Highest status the evidence allows: {v.ceiling.toLowerCase()}.</li>{v.reasons.map(r => <li key={r}>{r}</li>)}</ul>
          </div>
          <div className="two">
            <div className="card"><h3>Artifact features</h3><ul className="plain small">{f.obs.map(o => <li key={o}><span className="kind obs">Observation</span> {OBS[o]}</li>)}</ul></div>
            <div className="card"><h3>Similar artifacts</h3>{f.sim.length ? <div className="simgrid">{f.sim.map(id => <SimCard key={id} s={SIM.find(s => s.id === id)!} />)}</div> : <p className="small muted">None relevant.</p>}</div>
          </div>
          <div className="card"><h3>Retrieved sources</h3>
            {v.sources.length ? <ul className="plain">{v.sources.map(id => {
              const s = ws.sources.find(x => x.id === id)!; const c = f.conflicts.includes(id);
              return <li key={id} className="src"><div className="between"><b className="small">{s.title}</b><span className="chip" style={c ? { color: "var(--terra)", borderColor: "var(--terra)" } : undefined}>{c ? "Conflicts" : "Supports"}</span></div>
                <div className="xs muted">{s.kind} · <span className={`rel-${s.rel}`}>{s.rel} reliability</span>{st.extra.includes(id) && " · added by you"}</div><div className="small">{s.sum}</div></li>;
            })}</ul> : <p className="small">{NO_SUPPORT}</p>}
            <div className="rowg" style={{ marginTop: 10 }}>
              <select aria-label="Add evidence" value={pick} onChange={e => setPick(e.target.value)}><option value="">Add evidence from knowledge base...</option>{addable.map(s => <option key={s.id} value={s.id}>{s.id} {s.title}</option>)}</select>
              <button className="btn sm" disabled={!pick} onClick={() => { ws.addEvidence(f.id, pick); setPick(""); }}>Add evidence</button>
            </div>
          </div>
          <div className="two">
            <div className="card"><h3>Related sites</h3>{f.sites.length ? <div className="rowg">{f.sites.map(s => <Link key={s} className="chip" to={`/sites?s=${s}`}>Site {s}</Link>)}</div> : <p className="small muted">None. {NO_SUPPORT}</p>}</div>
            <div className="card"><h3>Conflicts and alternatives</h3>
              <p className="small">{f.conflicts.length ? <>Conflicting source(s): {f.conflicts.join(", ")} (low reliability, no evidence cited).</> : "No conflicting sources retrieved."}</p>
              {f.alts.length > 0 && <ul className="bul small">{f.alts.map(a => <li key={a}>{a}</li>)}</ul>}</div>
          </div>
          <div className="card"><h3>Relevant timeline</h3>{f.id === "F4" || f.id === "F6" ? <Timeline /> : <p className="small muted">No timeline evidence for this finding.</p>}</div>
          <div className="card"><h3>Your review</h3><FindingCard f={f} /></div>
        </div>
      </div>
    </>
  );
}
