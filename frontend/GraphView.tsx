import { useRef, useState, type PointerEvent as RPE } from "react";
import { EDGES, NODES, TYPE_COLORS, type NodeType } from "../data/demo";

type P = Record<string, { x: number; y: number }>;
export function GraphView({ compact = false, selected, onSelect, hidden }: { compact?: boolean; selected?: string; onSelect?: (id: string) => void; hidden?: Set<NodeType> }) {
  const [pos, setPos] = useState<P>(() => Object.fromEntries(NODES.map(n => [n.id, { x: n.x, y: n.y }])));
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const nodes = compact
    ? NODES.filter(n => n.id === "n1" || EDGES.some(e => (e[0] === "n1" && e[1] === n.id) || (e[1] === "n1" && e[0] === n.id)))
    : NODES.filter(n => !hidden?.has(n.t));
  const ids = new Set(nodes.map(n => n.id));
  const edges = EDGES.filter(e => ids.has(e[0]) && ids.has(e[1]));
  const pt = (ev: RPE) => { const s = ref.current!; const p = s.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const m = s.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : p; };
  return (
    <div className="gwrap">
      <svg ref={ref} viewBox="0 0 900 570" role="img" aria-label="Knowledge graph" style={compact ? { pointerEvents: "none" } : undefined}>
        {edges.map((e, i) => {
          const a = pos[e[0]], b = pos[e[1]]; const hot = !compact && (e[0] === selected || e[1] === selected);
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={hot ? "var(--teal)" : "var(--muted)"} strokeWidth={hot ? 2.4 : 1.2} strokeDasharray={e[3] ? "6 4" : undefined} opacity={hot || compact ? 1 : 0.55} />
              {(hot || compact) && <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 4} fontSize="11" textAnchor="middle" fill="var(--ink)" paintOrder="stroke" stroke="var(--card)" strokeWidth="4">{e[2]}{e[3] ? " (possible)" : ""}</text>}
            </g>
          );
        })}
        {nodes.map(n => {
          const p = pos[n.id]; const on = n.id === selected;
          return (
            <g key={n.id} className="gnode" transform={`translate(${p.x} ${p.y})`} tabIndex={compact ? -1 : 0} role="button" aria-label={`${n.t}: ${n.l}`}
              onPointerDown={ev => { const q = pt(ev); drag.current = { id: n.id, dx: q.x - p.x, dy: q.y - p.y }; (ev.currentTarget as Element).setPointerCapture(ev.pointerId); }}
              onPointerMove={ev => { const d = drag.current; if (!d || d.id !== n.id) return; const q = pt(ev); setPos(s => ({ ...s, [n.id]: { x: Math.max(30, Math.min(870, q.x - d.dx)), y: Math.max(30, Math.min(540, q.y - d.dy)) } })); }}
              onPointerUp={() => { drag.current = null; onSelect?.(n.id); }}
              onKeyDown={ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onSelect?.(n.id); } }}>
              <circle r={on ? 26 : 20} fill={TYPE_COLORS[n.t]} stroke={on ? "var(--ink)" : "var(--card)"} strokeWidth="3" />
              <text y="5" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff" pointerEvents="none">{n.t[0]}</text>
              <text y={on ? 44 : 38} textAnchor="middle" fontSize="12" fill="var(--ink)" paintOrder="stroke" stroke="var(--card)" strokeWidth="4" pointerEvents="none">{n.l}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
