import { useEffect, useState, type ChangeEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { DemoChip, PageHead } from "../components/ui";
import { NO_SUPPORT } from "../data/demo";
import { useWorkspace } from "../state/Workspace";

export function SourcesPage() {
  const ws = useWorkspace();
  const [params] = useSearchParams();
  const hl = params.get("hl");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const kinds = ["all", ...Array.from(new Set(ws.sources.map(s => s.kind)))];
  const list = ws.sources.filter(s => (kind === "all" || s.kind === kind) && (!q || `${s.title} ${s.sum} ${s.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  useEffect(() => { if (hl) document.getElementById(`src-${hl}`)?.scrollIntoView({ block: "center" }); }, [hl]);
  function onDoc(e: ChangeEvent<HTMLInputElement>) {
    const d = e.target.files?.[0]; e.target.value = "";
    if (!d) return;
    ws.addSource({ id: `U${ws.sources.filter(s => s.user).length + 1}`, title: d.name, kind: "Uploaded document", rel: "Unrated", user: true, tags: ["upload"], sum: `Uploaded by you (${Math.round(d.size / 1024)} KB). Not yet embedded in this prototype.` });
  }
  return (
    <>
      <PageHead title="Research Papers / Sources" text="The demo knowledge base. Every claim in the app links back to an entry here." extra={<DemoChip />} />
      <div className="rowg" style={{ marginBottom: 12 }}>
        <input style={{ flex: 1, minWidth: 220 }} type="text" placeholder="Filter by title, topic or tag" aria-label="Filter sources" value={q} onChange={e => setQ(e.target.value)} />
        <select style={{ width: "auto" }} aria-label="Source type" value={kind} onChange={e => setKind(e.target.value)}>{kinds.map(k => <option key={k} value={k}>{k === "all" ? "All types" : k}</option>)}</select>
        <label className="btn sec" style={{ cursor: "pointer" }}>Add document<input type="file" accept=".pdf,.txt,.md,.doc,.docx" onChange={onDoc} hidden /></label>
      </div>
      <div className="two eq">
        {list.length ? list.map(s => (
          <article key={s.id} id={`src-${s.id}`} className={`card src${hl === s.id ? " hl" : ""}`}>
            <div className="between"><b>{s.id}</b><span className="chip demo">{s.user ? "Your upload" : "Demo Data"}</span></div>
            <h4>{s.title}</h4>
            <div className="xs muted">{s.kind} · <span className={`rel-${s.rel}`}>{s.rel} reliability</span></div>
            <p className="small">{s.sum}</p>
            <div className="rowg">{s.tags.map(t => <span key={t} className="chip xs">{t}</span>)}</div>
          </article>
        )) : <div className="card"><p>{NO_SUPPORT}</p></div>}
      </div>
      <p className="xs muted">Uploaded documents are listed here but not yet embedded. The full build chunks, embeds and searches them with metadata filters. Source titles above are placeholders, not real publications.</p>
    </>
  );
}
