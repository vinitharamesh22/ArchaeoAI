import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Coin } from "../components/Coin";
import { DemoChip, PageHead } from "../components/ui";
import { SUGGEST } from "../data/demo";
import { useWorkspace } from "../state/Workspace";

export function AssistantPage() {
  const ws = useWorkspace();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { const s = params.get("q"); if (s) { ws.ask(s); setParams({}, { replace: true }); } /* eslint-disable-next-line */ }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [ws.chat]);
  const send = (t: string) => { ws.ask(t); setQ(""); };
  return (
    <>
      <PageHead title="Research Assistant" text="Questions are routed to tools and agents, not answered from memory." extra={<DemoChip />} />
      <div className="chat">
        <div className="card">
          <div className="thread" aria-live="polite">
            {ws.chat.length === 0 && <div className="msg"><p className="nm">Ask about the current investigation. Each answer shows the tools it called and cites its sources. If nothing supports an answer, I say so.</p></div>}
            {ws.chat.map((m, i) => m.role === "u" ? <div key={i} className="msg u">{m.text}</div> : (
              <div key={i} className="msg">{m.pending ? <div className="tools"><span className="tool">calling tools...</span></div> : <><div className="tools">{m.tools?.map(t => <span key={t} className="tool">{t}</span>)}</div>{m.node}</>}</div>
            ))}
            <div ref={end} />
          </div>
          <form className="compose" onSubmit={e => { e.preventDefault(); send(q); }}>
            <input type="text" value={q} onChange={e => setQ(e.target.value)} placeholder="Ask about the artifact, sources, sites or alternatives" aria-label="Ask the research assistant" />
            <button className="btn ai" type="submit" disabled={!q.trim()}>Ask</button>
          </form>
          <div className="rowg" style={{ marginTop: 10 }}>{SUGGEST.map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>
        </div>
        <div className="card" style={{ alignSelf: "start" }}>
          <h3>Investigation in context</h3>
          <div className="imgframe" style={{ maxWidth: 160 }}><Coin /></div>
          <p className="small" style={{ marginTop: 8 }}>{ws.inv.title}</p>
          <p className="xs muted">Tools: similarity_search, retrieve_sources, knowledge_graph, verification, gazetteer_lookup.</p>
        </div>
      </div>
    </>
  );
}
