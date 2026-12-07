import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { SLABEL, type Sim, type Status } from "../data/demo";
import { Coin } from "./Coin";

export const Cite = ({ id }: { id: string }) => <Link className="cite" to={`/sources?hl=${id}`} title={`Open source ${id}`}>{id}</Link>;
export const Cites = ({ ids }: { ids: string[] }) => <>{ids.map(i => <Cite key={i} id={i} />)}</>;
export const StatusBadge = ({ s }: { s: Status }) => <span className={`st ${s}`}>{SLABEL[s]}</span>;
export const Meter = ({ c }: { c: number }) => {
  const n = Math.round(c * 5);
  return <span className="meter" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <i key={i} className={i < n ? "on" : ""} />)}</span>;
};
export const KindTag = ({ k }: { k: "obs" | "ret" | "hyp" }) => (
  <span className={`kind ${k}`}>{k === "obs" ? "Observation" : k === "ret" ? "Retrieved fact" : "AI hypothesis"}</span>
);
export const DemoChip = () => <span className="chip demo">Demo Data</span>;
export const PageHead = ({ title, text, extra }: { title: string; text?: string; extra?: ReactNode }) => (
  <div className="pagehead"><div><h1 className="h2">{title}</h1>{text && <p className="muted">{text}</p>}</div><div className="rowg">{extra}</div></div>
);

export function SimCard({ s }: { s: Sim }) {
  return (
    <div className="sim">
      <div className="pic"><Coin v={s.v} /></div>
      <b className="small">{s.name}</b>
      <div className="xs muted">{s.coll}, {s.site}</div>
      <div className="xs">{s.period}</div>
      <div className="between xs"><span>Similarity {s.score.toFixed(2)}</span><Cite id={s.src} /></div>
    </div>
  );
}

export function Timeline() {
  return (
    <svg viewBox="0 0 700 120" style={{ width: "100%", height: "auto" }} role="img" aria-label="Relative timeline of period hypotheses">
      <line x1="20" y1="70" x2="680" y2="70" stroke="var(--muted)" strokeWidth="1.5" />
      <text x="20" y="92" fontSize="11" fill="var(--muted)">earlier</text>
      <text x="680" y="92" fontSize="11" fill="var(--muted)" textAnchor="end">later</text>
      <rect x="190" y="18" width="230" height="14" rx="3" fill="var(--gold)" opacity=".6" />
      <text x="305" y="29" fontSize="10" fill="var(--ink)" textAnchor="middle">Site Alpha stratified layer (S3)</text>
      <rect x="190" y="44" width="230" height="20" rx="4" fill="var(--teal)" opacity=".85" />
      <text x="305" y="58" fontSize="11" fill="#fff" textAnchor="middle">Hypothesis range (S2, S3, S7)</text>
      <rect x="470" y="44" width="170" height="20" rx="4" fill="none" stroke="var(--terra)" strokeDasharray="4 3" strokeWidth="1.5" />
      <text x="555" y="58" fontSize="10" fill="var(--terra)" textAnchor="middle">Conflicting claim (S8, low reliability)</text>
      <text x="20" y="112" fontSize="11" fill="var(--muted)">Positions are schematic. No calendar dates are asserted. Narrowing needs dating evidence (S7).</text>
    </svg>
  );
}
