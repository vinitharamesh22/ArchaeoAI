// ALL DATA IN THIS FILE IS DEMO DATA. Source titles are placeholders, not real publications.
export type Status = "SUPPORTED" | "PROBABLE" | "POSSIBLE" | "UNKNOWN";
export const ORDER: Status[] = ["UNKNOWN", "POSSIBLE", "PROBABLE", "SUPPORTED"];
export const SLABEL: Record<Status, string> = { SUPPORTED: "Source-supported", PROBABLE: "Probable", POSSIBLE: "Possible", UNKNOWN: "Unknown" };
export const NO_SUPPORT = "No supporting source was found in the available knowledge base.";
export const DISCLAIMER = "AI-generated archaeological interpretations are hypotheses and should be verified by qualified researchers.";

export type Source = { id: string; title: string; kind: string; rel: "High" | "Medium" | "Low" | "Unrated"; tags: string[]; sum: string; user?: boolean };
export const SOURCES: Source[] = [
  { id: "S1", title: "Catalogue note: disc-form metal objects with stamped symbols", kind: "Museum catalogue", rel: "High", tags: ["coin", "disc", "stamped", "symbol", "catalogue", "metal"], sum: "Describes a typology of small disc-form metal objects bearing stamped or incised symbols on one face." },
  { id: "S2", title: "Study: symbol repertoires on stamped metal currency", kind: "Research paper", rel: "Medium", tags: ["symbol", "wheel", "repertoire", "currency", "period", "early historic"], sum: "Discusses recurring symbol groups and how combinations are used to propose broad period associations." },
  { id: "S3", title: "Excavation report: trench log for Site Alpha", kind: "Excavation report", rel: "High", tags: ["site", "alpha", "excavation", "stratigraphy", "period", "early historic"], sum: "Records stamped disc-form finds in a stratified layer assigned to a broad early-historic phase." },
  { id: "S4", title: "Collection database: type-series records (Collection M)", kind: "Database", rel: "Medium", tags: ["collection", "type", "series", "catalogue", "coin", "similar"], sum: "Holds catalogue records for items A1 and A2 including find-site fields and motif tags." },
  { id: "S5", title: "Note: animal motifs on early metal objects", kind: "Research paper", rel: "Medium", tags: ["elephant", "animal", "motif", "symbol", "significance"], sum: "Reviews quadruped and elephant-like motifs and cautions that stylised forms are easily confused." },
  { id: "S6", title: "Gazetteer: regional archaeological site list", kind: "Database", rel: "Medium", tags: ["site", "region", "gazetteer", "alpha", "beta"], sum: "Lists sites by region; provenance of objects without findspot data cannot be assigned from it." },
  { id: "S7", title: "Review: dating approaches for small metal finds", kind: "Research paper", rel: "High", tags: ["dating", "period", "metal", "method", "typology", "stratigraphy"], sum: "Explains why typology alone gives broad ranges and that stratigraphic or scientific dating is needed to narrow them." },
  { id: "S8", title: "Forum thread: collectors discussing a similar-looking piece", kind: "Web page", rel: "Low", tags: ["forum", "collector", "later", "period", "coin"], sum: "Unreviewed discussion suggesting a later date for a similar-looking piece. No evidence cited." },
];

export const OBS: Record<string, string> = {
  O1: "Roughly circular disc with an uneven edge",
  O2: "Stamped or incised symbols on the visible face",
  O3: "Quadruped figure with a raised trunk-like feature (stylised)",
  O4: "Circular symbol with radiating lines",
  O5: "Surface patina; tone is consistent with a metal object",
  O6: "No clearly legible inscription",
  O7: "Reverse face not provided",
};

export type Sim = { id: string; name: string; coll: string; site: string; period: string; src: string; score: number; v: number };
export const SIM: Sim[] = [
  { id: "A1", name: "Catalogue item A1", coll: "Collection M", site: "Site Alpha", period: "Per record: early historic (unverified)", src: "S4", score: 0.82, v: 1 },
  { id: "A2", name: "Catalogue item A2", coll: "Collection M", site: "Site Beta", period: "Not stated in record", src: "S4", score: 0.74, v: 2 },
  { id: "A3", name: "Reference image A3", coll: "Open reference set", site: "Findspot unknown", period: "Not stated in record", src: "S1", score: 0.69, v: 3 },
  { id: "A4", name: "Reference image A4", coll: "Open reference set", site: "Site Alpha", period: "Per record: early historic (unverified)", src: "S3", score: 0.61, v: 0 },
];

export type Finding = { id: string; title: string; kind: "obs" | "ret" | "hyp"; proposed: Status; conf: number; row: string; text: string; obs: string[]; sources: string[]; sim: string[]; sites: string[]; conflicts: string[]; alts: string[] };
export const FINDINGS: Finding[] = [
  { id: "F1", title: "Object type: coin-like stamped disc", kind: "hyp", proposed: "PROBABLE", conf: 0.6, row: "Object type", text: "Disc form with stamped symbols matches the coin-like typology described in the retrieved catalogue records.", obs: ["O1", "O2", "O5"], sources: ["S1", "S4"], sim: ["A1", "A2"], sites: [], conflicts: [], alts: ["Token or weight with stamped marks", "Decorative disc or ornament"] },
  { id: "F2", title: "Motif: stylised elephant-like figure", kind: "obs", proposed: "POSSIBLE", conf: 0.5, row: "Detected symbols", text: "A quadruped with a raised trunk-like feature is visible. Stylised animal motifs are easily confused, so this stays a possibility.", obs: ["O3", "O4"], sources: ["S5", "S2"], sim: ["A1", "A4"], sites: [], conflicts: [], alts: ["Another quadruped (e.g. bull-like form)", "Wear pattern that resembles a figure"] },
  { id: "F3", title: "Material: possibly a copper alloy", kind: "hyp", proposed: "POSSIBLE", conf: 0.4, row: "Possible material", text: "Surface tone suggests a copper-based metal, but patina can mislead. Only analysis of the metal can settle this.", obs: ["O5"], sources: ["S7"], sim: ["A1"], sites: [], conflicts: [], alts: ["Silver with corrosion layer", "Lead-rich alloy"] },
  { id: "F4", title: "Period: possible early-historic association", kind: "hyp", proposed: "POSSIBLE", conf: 0.4, row: "Possible period", text: "Symbol combination and similar catalogued items point to a broad early-historic range. One low-reliability source disagrees.", obs: ["O2", "O3", "O4"], sources: ["S2", "S3", "S7", "S8"], sim: ["A1", "A4"], sites: ["Alpha"], conflicts: ["S8"], alts: ["Later-period issue reusing older symbols", "Modern replica of a historic type"] },
  { id: "F5", title: "Region: insufficient evidence", kind: "hyp", proposed: "UNKNOWN", conf: 0.1, row: "Possible region", text: "No findspot is given for this object. Similar items come from different sites, so region cannot be assigned.", obs: ["O7"], sources: ["S6"], sim: ["A1", "A2"], sites: ["Alpha", "Beta"], conflicts: [], alts: ["Region of Site Alpha", "Region of Site Beta"] },
  { id: "F6", title: "Exact date and issuing authority", kind: "hyp", proposed: "UNKNOWN", conf: 0, row: "Date and issuer", text: "Insufficient visual evidence. A narrower date needs context, metal analysis, or an inscription.", obs: ["O6"], sources: [], sim: [], sites: [], conflicts: [], alts: [] },
];
export const findingById = (id: string) => FINDINGS.find(f => f.id === id)!;

export type Site = { id: string; name: string; x: number; y: number; type: string; src: string[]; art: string[]; desc: string };
export const SITES: Site[] = [
  { id: "Alpha", name: "Site Alpha", x: 250, y: 130, type: "Settlement mound (demo)", src: ["S3", "S6"], art: ["A1", "A4"], desc: "Demo site with a stratified excavation report assigning stamped disc finds to a broad early-historic phase." },
  { id: "Beta", name: "Site Beta", x: 470, y: 230, type: "Hoard findspot (demo)", src: ["S6"], art: ["A2"], desc: "Demo site recorded in the gazetteer. No excavation report is available in the knowledge base." },
  { id: "Gamma", name: "Site Gamma", x: 120, y: 260, type: "Survey scatter (demo)", src: ["S6"], art: [], desc: "Demo site with surface survey only. No linked artifacts." },
];

export type NodeType = "Artifact" | "Site" | "Symbol" | "Period" | "Culture" | "Person" | "Inscription" | "Paper" | "Collection";
export const TYPE_COLORS: Record<NodeType, string> = { Artifact: "#A5502F", Site: "#5E6B3A", Symbol: "#A8832F", Period: "#1E6B68", Culture: "#8B5E2F", Person: "#7A7468", Inscription: "#8E3F4A", Paper: "#4F5F7A", Collection: "#6E4B7A" };
export type GNode = { id: string; t: NodeType; l: string; x: number; y: number; d: string; s?: string[] };
export const NODES: GNode[] = [
  { id: "n1", t: "Artifact", l: "Sample coin", x: 450, y: 290, d: "The object under investigation (demo image)." },
  { id: "n8", t: "Symbol", l: "Elephant-like motif", x: 290, y: 190, d: "Stylised quadruped with a raised trunk-like feature.", s: ["S5"] },
  { id: "n9", t: "Symbol", l: "Wheel-like symbol", x: 290, y: 400, d: "Circular symbol with radiating lines.", s: ["S2"] },
  { id: "n10", t: "Inscription", l: "Faint marks", x: 450, y: 480, d: "Possible marks, not legible. No reading offered." },
  { id: "n2", t: "Artifact", l: "Item A1", x: 620, y: 160, d: "Catalogued similar item from Collection M.", s: ["S4"] },
  { id: "n3", t: "Artifact", l: "Item A2", x: 660, y: 400, d: "Catalogued similar item from Collection M.", s: ["S4"] },
  { id: "n4", t: "Site", l: "Site Alpha", x: 770, y: 110, d: "Demo site with an excavation report.", s: ["S3"] },
  { id: "n5", t: "Site", l: "Site Beta", x: 800, y: 330, d: "Demo site recorded in the gazetteer.", s: ["S6"] },
  { id: "n6", t: "Period", l: "Early historic (broad)", x: 800, y: 230, d: "Broad phase used in demo sources. Not a narrow date.", s: ["S3", "S7"] },
  { id: "n7", t: "Culture", l: "Culture X (demo)", x: 640, y: 530, d: "Placeholder culture node." },
  { id: "n11", t: "Paper", l: "Symbol repertoires study", x: 110, y: 400, d: "Demo source S2.", s: ["S2"] },
  { id: "n12", t: "Paper", l: "Animal motifs note", x: 100, y: 190, d: "Demo source S5.", s: ["S5"] },
  { id: "n13", t: "Collection", l: "Collection M", x: 560, y: 50, d: "Demo museum collection holding items A1 and A2.", s: ["S4"] },
  { id: "n14", t: "Person", l: "Issuer (unknown)", x: 230, y: 520, d: "Issuing authority is unknown. Shown to mark the gap." },
];
// [from, to, relation, possibleOnly]
export type GEdge = [string, string, string, boolean];
export const EDGES: GEdge[] = [
  ["n1", "n8", "Contains", false], ["n1", "n9", "Contains", false], ["n1", "n10", "Contains", true], ["n1", "n2", "Similar to", false], ["n1", "n3", "Similar to", false],
  ["n2", "n4", "Found at", false], ["n3", "n5", "Found at", false], ["n2", "n13", "Belongs to", false], ["n4", "n6", "Associated with", false], ["n5", "n6", "Associated with", false],
  ["n6", "n7", "Related to", false], ["n8", "n12", "Mentioned in", false], ["n9", "n11", "Mentioned in", false], ["n1", "n6", "Associated with", true], ["n14", "n7", "Related to", true], ["n1", "n4", "Associated with", true],
];

export const SUGGEST = ["What is the significance of this symbol?", "Find similar artifacts.", "Compare this with artifacts from another site.", "Show the historical sources supporting this interpretation.", "What alternative interpretations exist?", "Summarize all sources."];

export const conf = (c: number) => (c < 0.2 ? "Very low" : c < 0.35 ? "Low" : c < 0.65 ? "Moderate" : "High");

/** Evidence verification. A finding's status can never exceed what its sources allow,
 *  and researcher review (accept/edit) never raises it. */
export function verify(f: Finding, extra: string[], all: Source[]) {
  const ids = [...f.sources, ...extra.filter(e => !f.sources.includes(e))];
  const found = ids.map(i => all.find(s => s.id === i)).filter((s): s is Source => !!s);
  const supporters = found.filter(s => !f.conflicts.includes(s.id) && s.rel !== "Low");
  const hi = supporters.filter(s => s.rel === "High").length;
  const allDemo = supporters.every(s => !s.user);
  const reasons: string[] = [];
  let ceiling: Status = "UNKNOWN";
  if (supporters.length >= 1) ceiling = "POSSIBLE";
  if (supporters.length >= 2) ceiling = "PROBABLE";
  if (supporters.length === 0) reasons.push("No reliable supporting source retrieved.");
  else if (supporters.length === 1) reasons.push("Only one supporting source.");
  if (hi >= 2 && f.conflicts.length === 0) {
    if (allDemo) reasons.push("All sources are demo placeholders, so nothing can be marked source-supported.");
    else ceiling = "SUPPORTED";
  }
  if (f.conflicts.length) {
    if (ORDER.indexOf(ceiling) > 2) ceiling = "PROBABLE";
    reasons.push(`Conflicting evidence: ${f.conflicts.join(", ")}.`);
  }
  const low = found.filter(s => s.rel === "Low").map(s => s.id);
  if (low.length) reasons.push(`Low-reliability source(s) ${low.join(", ")} carry little weight.`);
  const status = ORDER[Math.min(ORDER.indexOf(f.proposed), ORDER.indexOf(ceiling))];
  if (status !== f.proposed) reasons.push(`Proposed ${SLABEL[f.proposed]} was capped to ${SLABEL[status]}.`);
  reasons.push("Accepting or editing a finding never raises its status.");
  return { status, ceiling, reasons, sources: ids };
}
