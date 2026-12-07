/** Subtle topographic contour lines used as a background texture. */
export function Topo({ seed = 1 }: { seed?: number }) {
  const paths: string[] = [];
  for (let r = 30; r < 520; r += 28) {
    let d = "";
    for (let a = 0; a <= 64; a++) {
      const t = (a / 64) * Math.PI * 2;
      const k = 1 + 0.14 * Math.sin(t * 3 + r / 70 + seed) + 0.08 * Math.sin(t * 5 - r / 40);
      d += `${a ? "L" : "M"}${(420 + Math.cos(t) * r * 1.5 * k).toFixed(1)} ${(200 + Math.sin(t) * r * 0.8 * k).toFixed(1)}`;
    }
    paths.push(d + "Z");
  }
  return (
    <svg className="topo" viewBox="0 0 840 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} fill="none" stroke="#C9A96A" strokeWidth="1" />)}
    </svg>
  );
}
