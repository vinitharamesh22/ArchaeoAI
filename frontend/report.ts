import { DISCLAIMER, FINDINGS, NO_SUPPORT, OBS, SIM, SITES, SLABEL, conf, verify, type Source } from "../data/demo";
import type { Inv } from "./Workspace";

export function buildReport(inv: Inv, sources: Source[]): string {
  const L: string[] = [];
  const v = (id: string) => verify(FINDINGS.find(f => f.id === id)!, inv.findings[id].extra, sources);
  const refs = (a: string[]) => (a.length ? `[${a.join(", ")}]` : "");
  L.push("# ArchaeoAI research report (Demo Data)", `> ${DISCLAIMER}`, "");
  L.push("## 1. Investigation Overview", `Title: ${inv.title}. Created ${new Date(inv.created).toLocaleString()}.`);
  L.push("## 2. Research Question", inv.question);
  L.push("## 3. Artifact/Object Description", `Sample ancient coin (demo image). Observations: ${Object.values(OBS).join("; ")}.`);
  L.push("## 4. Visual Analysis");
  FINDINGS.slice(0, 3).forEach(f => L.push(`- ${f.title} [${SLABEL[v(f.id).status]}, ${conf(f.conf)} confidence]. ${inv.findings[f.id].edit || f.text} ${refs(v(f.id).sources)}`));
  L.push("## 5. Inscription/Text Analysis", "No legible inscription on the visible face. Insufficient visual evidence for a reading.");
  L.push("## 6. Historical Context", "Retrieved context (demo): stamped disc-form objects are catalogued [S1]; symbol repertoires are used for broad period association [S2]; a stratified layer at Site Alpha is assigned to a broad early-historic phase [S3]; typology alone yields wide ranges [S7].");
  L.push("## 7. Similar Artifacts");
  SIM.forEach(s => L.push(`- ${s.id} ${s.name} (${s.coll}, ${s.site}), similarity ${s.score.toFixed(2)} [${s.src}]. Visual similarity is not proof of relationship.`));
  L.push("## 8. Related Sites");
  SITES.slice(0, 2).forEach(s => L.push(`- ${s.name}: ${s.desc} ${refs(s.src)}`));
  L.push("## 9. Evidence");
  FINDINGS.forEach(f => L.push(`- ${f.id} ${f.title}: ${v(f.id).sources.length ? "sources " + v(f.id).sources.join(", ") : NO_SUPPORT} Review: ${inv.findings[f.id].review}.`));
  L.push("## 10. Alternative Interpretations");
  FINDINGS.filter(f => f.alts.length).forEach(f => L.push(`- ${f.row}: ${f.alts.join("; ")}`));
  L.push("## 11. Confidence Assessment");
  FINDINGS.forEach(f => L.push(`- ${f.title}: ${SLABEL[v(f.id).status]}, ${conf(f.conf)} confidence${inv.findings[f.id].review === "rejected" ? " (rejected by researcher)" : ""}`));
  L.push("## 12. References");
  const used = new Set<string>(); FINDINGS.forEach(f => v(f.id).sources.forEach(i => used.add(i)));
  [...used].sort().forEach(i => { const s = sources.find(x => x.id === i); if (s) L.push(`- [${i}] ${s.title} (${s.kind}, ${s.rel} reliability${s.user ? ", uploaded by researcher" : "; demo placeholder"})`); });
  L.push("## 13. Researcher Notes");
  const notes = FINDINGS.filter(f => inv.findings[f.id].note);
  if (notes.length) notes.forEach(f => L.push(`- ${f.id}: ${inv.findings[f.id].note}`)); else L.push("No notes added.");
  return L.join("\n");
}
