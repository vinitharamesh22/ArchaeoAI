import { useEffect, useState } from "react";
import { api } from "../auth/api";
import { DemoChip, PageHead } from "../components/ui";
import { buildReport } from "../state/report";
import { newInv, useWorkspace, type Inv } from "../state/Workspace";

type Inv0 = { id: number; title: string };
type Rep = { id: number; title: string; created_at: string };

export function ReportsPage() {
  const ws = useWorkspace();
  const [saved, setSaved] = useState<Inv0[]>([]);
  const [reps, setReps] = useState<Rep[]>([]);
  const [sel, setSel] = useState("current");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const loadReps = () => api<Rep[]>("/api/reports").then(setReps).catch(() => setMsg("Could not reach the backend. Reports can still be generated and downloaded."));
  useEffect(() => { loadReps(); api<Inv0[]>("/api/investigations").then(setSaved).catch(() => {}); }, []);

  async function generate() {
    setMsg("");
    try {
      let inv: Inv = ws.inv;
      if (sel !== "current") {
        const r = await api<{ snapshot: string; question: string }>(`/api/investigations/${sel}`);
        const s = JSON.parse(r.snapshot) as Inv; const b = newInv(s.question || r.question);
        inv = { ...b, ...s, findings: { ...b.findings, ...s.findings } };
      }
      setText(buildReport(inv, ws.sources));
    } catch { setMsg("Could not build that report."); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); setMsg("Report copied."); } catch { setMsg("Copy was blocked by the browser. Use Download instead."); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    const a = document.createElement("a"); a.href = url; a.download = "archaeoai-report.md"; a.click(); URL.revokeObjectURL(url);
  }
  async function saveRep() {
    try { await api("/api/reports", { method: "POST", body: JSON.stringify({ title: `${ws.inv.title} report`, body: text }) }); setMsg("Saved to your account."); loadReps(); }
    catch { setMsg("Could not save to your account."); }
  }
  async function view(id: number) {
    try { const r = await api<{ body: string }>(`/api/reports/${id}`); setText(r.body); } catch { setMsg("Could not open that report."); }
  }
  async function del(id: number) { try { await api(`/api/reports/${id}`, { method: "DELETE" }); loadReps(); } catch { setMsg("Could not delete it."); } }

  return (
    <>
      <PageHead title="Generated Reports" text="Structured reports built from your reviewed findings. Rejected findings are marked and your notes are included." extra={<DemoChip />} />
      <div className="card rowg">
        <select style={{ width: "auto" }} aria-label="Investigation" value={sel} onChange={e => setSel(e.target.value)}>
          <option value="current">Current investigation</option>
          {saved.map(s => <option key={s.id} value={s.id}>{s.title} (saved #{s.id})</option>)}
        </select>
        <button className="btn ai" onClick={generate}>Generate report</button>
        {msg && <span className="small muted" role="status">{msg}</span>}
      </div>
      {text && (
        <div className="card">
          <div className="between"><h3>Report preview</h3><div className="rowg"><button className="btn sec sm" onClick={copy}>Copy</button><button className="btn sec sm" onClick={download}>Download .md</button><button className="btn sec sm" onClick={saveRep}>Save to my account</button></div></div>
          <pre className="report">{text}</pre>
        </div>
      )}
      <div className="sect"><h3>Your saved reports</h3>
        {reps.length ? <ul className="plain">{reps.map(r => <li key={r.id} className="card flat between"><span><b>{r.title}</b><br /><span className="xs muted">{new Date(r.created_at).toLocaleString()}</span></span><span className="rowg"><button className="btn sec sm" onClick={() => view(r.id)}>View</button><button className="btn sec sm" onClick={() => del(r.id)}>Delete</button></span></li>)}</ul> : <p className="muted">No saved reports yet.</p>}
      </div>
    </>
  );
}
