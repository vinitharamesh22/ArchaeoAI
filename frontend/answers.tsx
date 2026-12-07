import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { FINDINGS, NO_SUPPORT, SIM, SOURCES, findingById, verify, type Source } from "../data/demo";
import { Cites, StatusBadge } from "../components/ui";
import type { Inv } from "./Workspace";

/** Rule-based router standing in for the LLM tool-calling layer. Every answer lists the tools it "called"
 *  and cites demo sources. Anything without support says so. */
export function answer(q: string, inv: Inv, sources: Source[]): { tools: string[]; node: ReactNode } {
  if (/similar|resembl|find artifacts|like this/i.test(q)) {
    return { tools: ["similarity_search(image_embedding)", "retrieve_metadata"], node: (
      <><p>The demo index returned <b>{SIM.length}</b> visually similar items:</p>
        <ul className="bul">{SIM.map(s => <li key={s.id}><b>{s.id} {s.name}</b> ({s.coll}, {s.site}), similarity {s.score.toFixed(2)} <Cites ids={[s.src]} /></li>)}</ul>
        <p className="small muted">Visual similarity is not proof of historical relationship.</p></>) };
  }
  if (/compare/i.test(q)) {
    return { tools: ["similarity_search", "retrieve_metadata", "compare_artifacts(sample, A1)"], node: (
      <><p>Comparison with <b>A1</b> (Collection M, Site Alpha) <Cites ids={["S4"]} />:</p>
        <table className="t"><thead><tr><th>Feature</th><th>Sample coin</th><th>A1</th></tr></thead><tbody>
          <tr><td>Elephant-like motif</td><td>Present (stylised)</td><td>Tagged in record</td></tr>
          <tr><td>Wheel-like symbol</td><td>Present</td><td>Tagged in record</td></tr>
          <tr><td>Findspot</td><td>Unknown</td><td>Site Alpha</td></tr>
          <tr><td>Period</td><td>Possible, broad</td><td>Early historic (unverified)</td></tr></tbody></table>
        <p className="small muted">Shared symbols suggest a type relationship at most. They do not establish a shared origin.</p></>) };
  }
  if (/alternativ/i.test(q)) {
    return { tools: ["verification.alternatives"], node: (
      <><p>Alternatives the evidence has not ruled out:</p>
        <ul className="bul">{FINDINGS.filter(f => f.alts.length).map(f => <li key={f.id}><b>{f.row}:</b> {f.alts.join("; ")}</li>)}</ul></>) };
  }
  if (/site|where/i.test(q)) {
    return { tools: ["knowledge_graph.neighbors(Artifact)", "gazetteer_lookup"], node: (
      <><p>No findspot is recorded for the sample coin, so no site can be assigned <Cites ids={["S6"]} />. Similar items are linked to <b>Site Alpha</b> (A1, A4) and <b>Site Beta</b> (A2) <Cites ids={["S4", "S3"]} />. Those links come from similarity only.</p>
        <p><Link className="chip" to="/sites">Open Site Analysis</Link></p></>) };
  }
  if (/significan|symbol|motif|elephant|wheel/i.test(q)) {
    return { tools: ["retrieve_sources(symbol)", "knowledge_graph.neighbors(Symbol)"], node: (
      <><p>Retrieved material discusses recurring symbol groups and how combinations are used to propose broad periods <Cites ids={["S2"]} />. For the animal motif, the note warns that stylised quadrupeds are easily confused <Cites ids={["S5"]} />. Retrieved sources do not state what this specific symbol meant.</p>
        <p className="small muted">Meaning of the symbol: {NO_SUPPORT}</p></>) };
  }
  if (/summar/i.test(q)) {
    return { tools: ["retrieve_sources(all)", "summarize"], node: (
      <><p>Summary of {sources.length} sources:</p>
        <ul className="bul">{sources.map(s => <li key={s.id}>{s.sum} <Cites ids={[s.id]} /> <span className="xs muted">({s.rel} reliability)</span></li>)}</ul></>) };
  }
  if (/support|source|cite|evidence|hypothes|period/i.test(q)) {
    const f = findingById("F4"); const v = verify(f, inv.findings.F4.extra, sources);
    return { tools: ["retrieve_sources(F4)", "verification.explain(F4)"], node: (
      <><p>For <b>{f.title}</b> <StatusBadge s={v.status} />: supporting <Cites ids={["S2", "S3", "S7"]} />; conflicting <Cites ids={["S8"]} /> (low reliability).</p>
        <ul className="bul">{v.reasons.map(r => <li key={r} className="small">{r}</li>)}</ul>
        <p><Link className="chip" to="/evidence?f=F4">Open in Evidence Explorer</Link></p></>) };
  }
  const words = q.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  const hits = sources.filter(s => words.some(w => `${s.title} ${s.tags.join(" ")}`.toLowerCase().includes(w)));
  return { tools: ["retrieve_sources(keyword)"], node: hits.length
    ? <><p>Closest sources found:</p><ul className="bul">{hits.slice(0, 4).map(s => <li key={s.id}>{s.title} <Cites ids={[s.id]} /></li>)}</ul></>
    : <p>{NO_SUPPORT}</p> };
}
void SOURCES;
