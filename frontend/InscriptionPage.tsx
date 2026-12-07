import { Cites, DemoChip, Meter, PageHead, StatusBadge } from "../components/ui";
import { NO_SUPPORT } from "../data/demo";
import { useWorkspace } from "../state/Workspace";

const P = ["M8 30V6M8 18h12", "M8 6h16v24H8z", "M6 30L16 6l10 24M10 22h12", "M8 8h16M16 8v22", "M8 6l16 24M24 6L8 30", "M8 18a8 8 0 1016 0 8 8 0 10-16 0", "M10 6v24M10 18l14-12M10 18l14 12"];
const Glyph = ({ i }: { i: number }) => <svg viewBox="0 0 32 36"><path d={P[i]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>;
const UNCERTAIN = [2, 5];

function Slab() {
  return (
    <svg viewBox="0 0 400 150" role="img" aria-label="Demo inscription slab" style={{ width: "100%" }}>
      <path d="M14 22l40-10 300 6 34 14-6 100-30 10-300-4-36-14z" fill="#B9AC96" />
      {P.map((d, i) => <path key={i} transform={`translate(${26 + i * 50} 70)`} d={d} fill="none" stroke="#3a2d1f" strokeWidth="3.5" strokeLinecap="round" opacity={UNCERTAIN.includes(i) ? 0.45 : 0.85} />)}
      <circle cx="228" cy="82" r="14" fill="#8f8470" opacity=".5" />
    </svg>
  );
}

export function InscriptionPage() {
  const ws = useWorkspace();
  return (
    <>
      <PageHead title="Analyze Inscription" text="Reads visible text, flags uncertain characters, and keeps what was seen apart from what was guessed." extra={<DemoChip />} />
      <div className="card">
        <div className="inputgrid" style={{ gridTemplateColumns: "minmax(220px,420px) 1fr" }}>
          <div className="imgframe" style={{ aspectRatio: "8/3", background: "#d9cdb2" }}><Slab /></div>
          <div className="stack" style={{ alignContent: "start" }}>
            <p className="small muted nm">Sample slab with generic marks (Demo Data). This prototype does not run OCR on uploaded files.</p>
            <div><button className="btn ai" onClick={() => ws.setInscRan(true)}>{ws.inscRan ? "Run again" : "Analyze inscription"}</button></div>
            <div className="note nm">The full build separates OCR, script recognition, transliteration and translation, and withholds later steps when earlier ones are uncertain.</div>
          </div>
        </div>
      </div>
      {ws.inscRan && (
        <div className="three" style={{ marginTop: 16 }}>
          <div className="card">
            <div className="between"><h3>Observed text</h3><span className="kind obs">Observation</span></div>
            <div className="kv"><dt>Detected script</dt><dd>Not confirmed. Candidate A (28%), Candidate B (19%). Insufficient visual evidence.</dd></div>
            <div className="kv"><dt>Extracted glyphs</dt><dd><div className="glyphs">{P.map((_, i) => <div key={i} className={`glyph${UNCERTAIN.includes(i) ? " unc" : ""}`}><Glyph i={i} /><span className="xs">{i + 1}</span></div>)}</div></dd></div>
            <div className="kv"><dt>Uncertain characters</dt><dd>Glyphs 3 and 6 (worn strokes), shown with dashed borders.</dd></div>
          </div>
          <div className="card">
            <div className="between"><h3>AI reconstruction</h3><span className="kind hyp">AI hypothesis</span></div>
            <div className="kv"><dt>Transliteration</dt><dd>Withheld until the researcher confirms the script.</dd></div>
            <div className="kv"><dt>Restoration</dt><dd>Possible gap near glyph 6. Suggestions are ranked and none is accepted.<div className="glyphs" style={{ marginTop: 6 }}><div className="glyph gap"><Glyph i={1} /><span className="xs">42%</span></div><div className="glyph gap"><Glyph i={3} /><span className="xs">31%</span></div></div></dd></div>
            <div className="kv"><dt>Translation</dt><dd>Not offered. {NO_SUPPORT}</dd></div>
            <div className="kv"><dt>Confidence</dt><dd><Meter c={0.2} /> Low</dd></div>
          </div>
          <div className="card">
            <div className="between"><h3>Historical interpretation</h3><span className="kind ret">Retrieved context</span></div>
            <p className="small">Only general context was found: inscribed objects help dating when paired with archaeological context <Cites ids={["S7"]} />. No source links this text to a person, ruler or event.</p>
            <div className="rowg"><StatusBadge s="UNKNOWN" /><span className="chip ai">Researcher verification required</span></div>
            <p className="xs muted">Observed text, AI reconstruction and historical interpretation stay separate so one never passes for another.</p>
          </div>
        </div>
      )}
    </>
  );
}
