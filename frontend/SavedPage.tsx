import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../auth/api";
import { PageHead } from "../components/ui";
import { newInv, useWorkspace, type Inv } from "../state/Workspace";

type Row = { id: number; title: string; question: string; created_at: string; has_snapshot: boolean };

export function SavedPage() {
  const ws = useWorkspace();
  const nav = useNavigate();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState("");
  const load = () => api<Row[]>("/api/investigations").then(r => { setRows(r); setErr(""); }).catch(() => setErr("Could not load your investigations. Is the backend running?"));
  useEffect(() => { load(); }, []);

  async function open(id: number, to: string) {
    try {
      const r = await api<Row & { snapshot: string }>(`/api/investigations/${id}`);
      const saved = JSON.parse(r.snapshot) as Inv; const base = newInv(saved.question || r.question);
      ws.loadInv({ ...base, ...saved, image: null, findings: { ...base.findings, ...saved.findings } });
      nav(to);
    } catch { setErr("Could not open this investigation."); }
  }
  async function del(id: number) {
    try { await api(`/api/investigations/${id}`, { method: "DELETE" }); load(); } catch { setErr("Could not delete it."); }
  }
  return (
    <>
      <PageHead title="Saved Investigations" text="Stored on the server and visible only to your Google account. Review decisions and notes are saved with each one." />
      {err && <div className="warn" role="alert">{err}</div>}
      {rows === null && !err && <p className="muted">Loading...</p>}
      {rows && rows.length === 0 && <div className="card"><h3>No saved investigations yet</h3><p className="muted">Run an investigation, review the findings, then choose Save investigation.</p></div>}
      <div className="two eq">
        {rows?.map(r => (
          <article key={r.id} className="card">
            <h3>{r.title}</h3>
            <p className="small muted">Saved {new Date(r.created_at).toLocaleString()}</p>
            <p className="small">{r.question || "No question recorded."}</p>
            <div className="rowg">
              <button className="btn" disabled={!r.has_snapshot} onClick={() => open(r.id, "/artifact")}>Open</button>
              <button className="btn sec" disabled={!r.has_snapshot} onClick={() => open(r.id, "/reports")}>Generate report</button>
              <button className="btn sec" onClick={() => del(r.id)}>Delete</button>
            </div>
            {!r.has_snapshot && <p className="xs muted">No saved findings. This record has a title and question only.</p>}
          </article>
        ))}
      </div>
    </>
  );
}
