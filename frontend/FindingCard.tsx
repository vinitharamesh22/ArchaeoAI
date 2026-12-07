import { useState } from "react";
import { Link } from "react-router-dom";
import { NO_SUPPORT, SLABEL, conf, verify, type Finding } from "../data/demo";
import { useWorkspace } from "../state/Workspace";
import { Cites, KindTag, Meter, StatusBadge } from "./ui";

export function FindingCard({ f }: { f: Finding }) {
  const ws = useWorkspace();
  const st = ws.inv.findings[f.id];
  const v = verify(f, st.extra, ws.sources);
  const [mode, setMode] = useState<"" | "edit" | "note">("");
  const [text, setText] = useState("");
  const open = (m: "edit" | "note") => { setText(m === "edit" ? st.edit || f.text : st.note); setMode(m); };
  const label = { accepted: "Accepted by researcher (status unchanged)", rejected: "Rejected by researcher", edited: "Edited by researcher (status unchanged)" } as const;
  return (
    <article className={`finding${st.review === "rejected" ? " rejected" : ""}`}>
      <div className="between"><h4>{f.title}</h4><StatusBadge s={v.status} /></div>
      <div className="rowg"><KindTag k={f.kind} /><Meter c={f.conf} /><span className="xs muted">Confidence: {conf(f.conf)}</span></div>
      <p className="small nm">{st.edit || f.text} {st.edit && <span className="chip">edited</span>}</p>
      {f.alts.length > 0 && <div className="xs muted">Alternatives: {f.alts.join("; ")}</div>}
      <div className="xs">{v.sources.length ? <>Sources: <Cites ids={v.sources} /></> : NO_SUPPORT}</div>
      {st.review === "pending" ? <span className="chip ai">Researcher verification required</span> : <span className="chip">{label[st.review]}</span>}
      {st.note && <div className="xs"><b>Note:</b> {st.note}</div>}
      <div className="rowg">
        <Link className="btn sec sm" to={`/evidence?f=${f.id}`}>View evidence</Link>
        <button className="btn sec sm" onClick={() => ws.setReview(f.id, "accepted")}>Accept</button>
        <button className="btn sec sm" onClick={() => ws.setReview(f.id, "rejected")}>Reject</button>
        <button className="btn sec sm" onClick={() => open("edit")}>Edit</button>
        <button className="btn sec sm" onClick={() => open("note")}>Add note</button>
      </div>
      {mode && (
        <div className="stack">
          <textarea aria-label={mode === "edit" ? "Edit interpretation" : "Researcher note"} value={text} onChange={e => setText(e.target.value)} />
          <div className="rowg">
            <button className="btn sm" onClick={() => { const t = text.trim(); if (mode === "edit") { if (t) ws.saveEdit(f.id, t === f.text ? "" : t); } else ws.saveNote(f.id, t); setMode(""); }}>{mode === "edit" ? "Save interpretation" : "Save note"}</button>
            <button className="btn sec sm" onClick={() => setMode("")}>Cancel</button>
          </div>
        </div>
      )}
      <span className="xs muted" hidden>{SLABEL[v.status]}</span>
    </article>
  );
}
