/** Geometry shared by the cusped arch (Mughal jharokha / Newari window) used in the hero, logo and CTA. */
export const ARCH = { width: 400, height: 640 };

export function archPath({ inset = 0, close = true } = {}) {
  const cx = 200;
  const spring = 262;
  const jamb = 192 - inset; // half the width of the opening
  const rx = 170 - inset;
  const ry = 205 - inset;
  const angles = [180, 156, 132, 109]; // where the scallops meet, left side
  const left = angles.map((a): [number, number] => {
    const t = (a * Math.PI) / 180;
    return [cx + rx * Math.cos(t), spring - ry * Math.sin(t)];
  });
  const right = [...left].reverse().map(([x, y]): [number, number] => [2 * cx - x, y]);
  const f = (n: number) => n.toFixed(1);
  const scallops = (pts: [number, number][]) =>
    pts.slice(1).map(([x, y], i) => {
      const r = Math.hypot(x - pts[i][0], y - pts[i][1]) * 0.53;
      return `A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y)}`;
    }).join("");
  const [px, py] = left[left.length - 1];
  const top = 14 + inset * 1.25;
  const half = cx - px;
  // Centre scallop rises to a soft point.
  const peak =
    `C${f(px - half * 0.12)} ${f(py - 30)} ${f(cx - half * 0.42)} ${f(top + 16)} ${cx} ${f(top)}` +
    `C${f(cx + half * 0.42)} ${f(top + 16)} ${f(cx + half * 1.12)} ${f(py - 30)} ${f(right[0][0])} ${f(right[0][1])}`;
  const d =
    `M${f(cx - jamb)} ${ARCH.height}V${spring}H${f(left[0][0])}` + scallops(left) + peak + scallops(right) + `H${f(cx + jamb)}V${ARCH.height}`;
  return close ? d + "Z" : d;
}
