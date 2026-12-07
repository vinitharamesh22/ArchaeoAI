import { useId } from "react";

const TINTS = [["#C79B63", "#6E4B2A"], ["#A9A9A0", "#55554F"], ["#B58452", "#5E3B22"], ["#9A9168", "#4C4630"]];

/** Illustrative DEMO artifact. Not a real archaeological object. v = style variant, viewBox crops to a detail. */
export function Coin({ v = 0, viewBox = "0 0 200 200", label = "Demo artifact illustration" }: { v?: number; viewBox?: string; label?: string }) {
  const id = useId().replace(/:/g, "");
  const [light, dark] = TINTS[v % 4];
  const ele = (
    <>
      <path d="M62 122c-4-24 14-38 38-36 22 2 36 14 34 36l-3 12h-9l-2-12h-12l-2 12h-9l-2-12h-14l-2 12h-9z" fill={dark} opacity=".78" />
      <path d="M66 104c-14 0-16 18-6 24" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" opacity=".78" />
    </>
  );
  const wheel = (
    <g stroke={dark} strokeWidth="2.4" fill="none" opacity=".8" transform="translate(100 64)">
      <circle r="14" /><circle r="4" />
      {[0, 45, 90, 135].map(a => <line key={a} x1="0" y1="-14" x2="0" y2="14" transform={`rotate(${a})`} />)}
    </g>
  );
  const arch = <path d="M58 160q42-44 84 0" fill="none" stroke={dark} strokeWidth="3" opacity=".7" />;
  const tree = <path d="M100 160V132M100 140l-12-12M100 140l12-12M100 150l-10-8M100 150l10-8" stroke={dark} strokeWidth="2.6" fill="none" opacity=".75" />;
  const motif = [<>{ele}{wheel}</>, <>{ele}{arch}</>, <>{wheel}{tree}</>, <>{ele}{tree}</>][v % 4];
  return (
    <svg viewBox={viewBox} role="img" aria-label={label}>
      <defs>
        <radialGradient id={`g${id}`} cx="40%" cy="35%" r="75%"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} /></radialGradient>
      </defs>
      <path d="M100 14c44 0 82 30 84 76 3 46-34 94-84 96-48 2-84-42-82-90 2-48 32-82 82-82z" fill={`url(#g${id})`} stroke={dark} strokeWidth="2" />
      <circle cx="100" cy="100" r="70" fill="none" stroke={dark} strokeWidth="1" strokeDasharray="2 5" opacity=".5" />
      {motif}
    </svg>
  );
}
