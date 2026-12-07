import { useState } from "react";
import { GraphView } from "../components/GraphView";
import { Cites, DemoChip, PageHead } from "../components/ui";
import { EDGES, NODES, TYPE_COLORS, type NodeType } from "../data/demo";

export function GraphPage() {
  const [sel, setSel] = useState("n1");
  const [hidden, setHidden] = useState<Set<NodeType>>(new Set());
  const n = NODES.find(x => x.id === sel)!;
  const conns = EDGES.filter(e => e[0] === sel || e[1] === sel).map(e => ({ rel: e[2], out: e[0] === sel, o: NODES.find(x => x.id === (e[0] === sel ? e[1] : e[0]))!, possible: e[3] }));
  const toggle = (t: NodeType) => setHidden(h => { const c = new Set(h); if (c.has(t)) c.delete(t); else c.add(t); return c; });
  return (
    <>
      <PageHead title="Knowledge Graph" text="Drag nodes to rearrange. Select one to see its relationships. Dashed edges are possible links, not established ones." extra={<DemoChip />} />
      <div className="legend">{(Object.keys(TYPE_COLORS) as NodeType[]).map(t => (
        <label key={t}><input type="checkbox" checked={!hidden.has(t)} onChange={() => toggle(t)} /><span className="swatch" style={{ background: TYPE_COLORS[t] }} />{t}</label>
      ))}</div>
      <div className="graphlayout">
        <GraphView selected={sel} onSelect={setSel} hidden={hidden} />
        <div className="card" style={{ alignSelf: "start" }}>
          <div className="rowg"><span className="chip" style={{ background: TYPE_COLORS[n.t], color: "#fff", border: 0 }}>{n.t}</span><DemoChip /></div>
          <h3 style={{ margin: "8px 0" }}>{n.l}</h3>
          <p className="small">{n.d}</p>
          {n.s && <div className="small">Sources: <Cites ids={n.s} /></div>}
          <h4 style={{ margin: "12px 0 6px" }}>Relationships ({conns.length})</h4>
          <ul className="plain small">{conns.map((c, i) => <li key={i}><span className="muted">{c.out ? "" : "\u2190 "}{c.rel}{c.out ? " \u2192" : ""}{c.possible ? " (possible)" : ""}</span> <button className="chip" onClick={() => setSel(c.o.id)}>{c.o.l}</button></li>)}</ul>
        </div>
      </div>
    </>
  );
}
