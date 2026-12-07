import { useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../auth/api";
import { Coin } from "../components/Coin";
import { FindingCard } from "../components/FindingCard";
import { GraphView } from "../components/GraphView";
import { Cites, DemoChip, Meter, PageHead, SimCard, StatusBadge, Timeline } from "../components/ui";
import { FINDINGS, OBS, SIM, SOURCES, SUGGEST, conf, verify } from "../data/demo";
import { DEFAULT_QUESTION, useWorkspace } from "../state/Workspace";

export function ArtifactPage() {
  const ws = useWorkspace();
  const [q, setQ] = useState(ws.inv.question || DEFAULT_QUESTION);
  const [view, setView] = useState<"full" | "detail">("full");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) { setMsg("Choose an image file (JPG, PNG or WebP)."); return; }
    if (f.size > 8 * 1024 * 1024) { setMsg("Image is over 8 MB. Choose a smaller file."); return; }
    const r = new FileReader();
    r.onload = () => { setMsg(""); ws.run(q, String(r.result)); };
    r.onerror = () => setMsg("Could not read that file. Try another image.");
    r.readAsDataURL(f);
  }
  async function save() {
    setSaving(true); setMsg("");
    try {
      await api("/api/investigations", { method: "POST", body: JSON.stringify({ title: ws.inv.title, question: ws.inv.question, snapshot: JSON.stringify({ ...ws.inv, image: null }) }) });
      setMsg("Saved to your account. Find it under Saved Investigations.");
    } catch { setMsg("Could not save. Check that the backend is running and you are signed in."); } finally { setSaving(false); }
  }

  const counts = { accepted: 0, edited: 0, rejected: 0, pending: 0 };
  FINDINGS.forEach(f => { counts[ws.inv.findings[f.id].review]++; });
  const unknown = FINDINGS.filter(f => verify(f, ws.inv.findings[f.id].extra, ws.sources).status === "UNKNOWN").length;

  const input = (
    <div className="card">
      <div className="inputgrid">
        <div className="dropzone">
          <div className="small muted">Upload an artifact photo (stays in your browser)</div>
          <input type="file" accept="image/*" onChange={onFile} aria-label="Upload artifact image" disabled={ws.running} />
          <div className="xs muted">or run on the sample coin</div>
        </div>
        <div className="stack">
          <label>Research question<textarea value={q} onChange={e => setQ(e.target.value)} /></label>
          <div className="rowg">
            <button className="btn ai" disabled={ws.running || !q.trim()} onClick={() => { setMsg(""); ws.run(q, null); }}>{ws.running ? "Investigating..." : "Run investigation"}</button>
            <span className="muted small">The orchestrator picks agents from your question.</span>
          </div>
          {msg && <div role="status" className="note">{msg}</div>}
        </div>
      </div>
    </div>
  );
  const activity = (
    <div className="card">
      <h3>Agent activity</h3>
      {ws.plan.length > 0 && <div className="rowg" style={{ marginBottom: 8 }}><span className="small muted">Orchestrator plan:</span>{ws.plan.map(p => <span key={p} className="chip ai">{p}</span>)}</div>}
      <div className="agents" aria-live="polite">
        {ws.steps.map(s => (
          <div key={s.n} className={`ag ${s.st}`}><span className="dot">{s.st === "done" ? "\u2713" : ""}</span><div><b>{s.n}</b>{s.st !== "wait" && <small>{s.d}</small>}</div></div>
        ))}
      </div>
    </div>
  );
  if (ws.running) return <><PageHead title="Analyze Artifact" text="Agents work in the open so you can see what ran." />{input}{activity}</>;

  const img = ws.inv.image;
  return (
    <>
      <PageHead title="Analyze Artifact" text="Upload an object and ask a question. Every finding keeps its evidence and its uncertainty." extra={<DemoChip />} />
      {input}
      {ws.steps.length > 0 && <details className="card flat"><summary>Agent activity log</summary>{activity}</details>}
      <div className="rowg" style={{ margin: "14px 0" }}>
        <button className="btn" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save investigation"}</button>
        <Link className="btn sec" to="/reports">Generate report</Link>
        <span className="muted small">Review: {counts.accepted} accepted, {counts.edited} edited, {counts.rejected} rejected, {counts.pending} pending</span>
      </div>

      <div className="work">
        <div>
          <div className="imgframe">{img ? <img alt="Uploaded artifact" src={img} /> : <Coin viewBox={view === "detail" ? "55 50 95 95" : "0 0 200 200"} />}</div>
          <div className="thumbs">
            <button aria-pressed={view === "full"} onClick={() => setView("full")} aria-label="Full view">{img ? <img alt="" src={img} /> : <Coin />}</button>
            <button aria-pressed={view === "detail"} onClick={() => setView("detail")} aria-label="Motif detail"><Coin viewBox="55 50 95 95" /></button>
            <button className="empty" disabled>Reverse not provided</button>
          </div>
          {img ? <div className="note" style={{ marginTop: 10 }}>Your image is shown here only. The demo vision provider returns sample findings, not an analysis of your photo.</div>
            : <div className="rowg" style={{ marginTop: 10 }}><DemoChip /><span className="muted small">Sample ancient coin</span></div>}
          <div className="sect"><h3>Visual characteristics</h3>
            <ul className="plain small">{Object.entries(OBS).map(([k, t]) => <li key={k}><span className="kind obs">Observation</span> {t}</li>)}</ul></div>
        </div>

        <div>
          <div className="card insight">
            <div className="between"><h3>Research insight</h3><span className="chip ai">Researcher verification required</span></div>
            <p>The object is probably a <b>coin-like stamped disc</b>. A broad early-historic association is <b>possible</b>, backed by <Cites ids={["S2", "S3", "S7"]} /> but disputed by a low-reliability source <Cites ids={["S8"]} />. Region and exact date are <b>unknown</b>: no findspot is available and the visible face has no legible text.</p>
            <p className="muted small nm">{unknown} of {FINDINGS.length} findings are unknown. None are source-supported, because every source here is demo data.</p>
          </div>
          <div className="card"><h3>Analysis</h3>
            {FINDINGS.filter(f => f.row !== "Date and issuer").map(f => {
              const v = verify(f, ws.inv.findings[f.id].extra, ws.sources);
              return <div key={f.id} className="kv"><dt>{f.row}</dt><dd><div className="rowg"><StatusBadge s={v.status} /><Meter c={f.conf} /><span className="xs muted">{conf(f.conf)}</span></div><div className="small">{f.title.replace(/^[^:]+:\s*/, "")}</div></dd></div>;
            })}
          </div>
          <div className="sect"><h3>Findings for review</h3><div className="stack">{FINDINGS.map(f => <FindingCard key={f.id} f={f} />)}</div></div>
        </div>

        <div className="stack">
          <div className="card"><h3>Historical context</h3>
            <p className="small">Stamped metal objects of this kind are discussed in the retrieved catalogue and paper <Cites ids={["S1", "S2"]} />. A stratified excavation report assigns similar finds to a broad phase <Cites ids={["S3"]} />. Typology alone gives wide ranges <Cites ids={["S7"]} />.</p>
            <span className="chip demo">Retrieved summary (demo)</span></div>
          <div className="card"><h3>Similar artifacts</h3><div className="simgrid">{SIM.map(s => <SimCard key={s.id} s={s} />)}</div>
            <p className="xs muted nm" style={{ marginTop: 8 }}>Visual similarity is not proof of historical relationship.</p></div>
          <div className="card"><h3>Sources</h3>
            <ul className="plain">{SOURCES.slice(0, 5).map(s => <li key={s.id} className="src"><div className="small"><b>{s.title}</b></div><div className="xs muted">{s.kind} · <span className={`rel-${s.rel}`}>{s.rel} reliability</span> <Cites ids={[s.id]} /></div></li>)}</ul>
            <Link className="btn sec sm" to="/sources" style={{ marginTop: 10 }}>All {ws.sources.length} sources</Link></div>
          <div className="card"><h3>Ask about this</h3><div className="rowg">{SUGGEST.slice(0, 3).map(s => <Link key={s} className="chip" to={`/assistant?q=${encodeURIComponent(s)}`}>{s}</Link>)}</div></div>
        </div>
      </div>

      <div className="two" style={{ marginTop: 16 }}>
        <div className="card"><div className="between"><h3>Evidence graph</h3><Link className="btn sec sm" to="/graph">Open full graph</Link></div><GraphView compact /></div>
        <div className="card"><h3>Timeline</h3><Timeline /></div>
      </div>
    </>
  );
}
