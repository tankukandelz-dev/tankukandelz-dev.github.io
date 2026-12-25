import { useId } from "react";

/**
 * The house pattern. "jali" is the eight-point star screen found in Indian
 * and Nepali carved windows; "asanoha" is the hemp-leaf lattice of Japanese kumiko.
 */
export function Lattice({
  kind = "jali",
  size = 72,
  strokeWidth = 1,
  className = "",
}: {
  kind?: "jali" | "asanoha";
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const id = useId();
  const s = size;
  let w = s;
  let h = s;
  let d = "";
  const f = (n: number) => +n.toFixed(2);
  if (kind === "jali") {
    const c = s / 2;
    const p = Array.from({ length: 8 }, (_, k) => [c + c * Math.cos((Math.PI / 4) * k), c + c * Math.sin((Math.PI / 4) * k)]);
    for (let k = 0; k < 8; k++) {
      const b = p[(k + 2) % 8];
      d += `M${f(p[k][0])} ${f(p[k][1])}L${f(b[0])} ${f(b[1])}`;
    }
    for (const k of [1, 3, 5, 7]) d += `M${f(p[k][0])} ${f(p[k][1])}L${p[k][0] > c ? s : 0} ${p[k][1] > c ? s : 0}`;
  } else {
    h = s * Math.sqrt(3);
    const q = h / 6;
    // Two rows of triangles, each split from its centre to its corners.
    for (const [ox, oy] of [[0, 0], [-s / 2, h / 2], [s / 2, h / 2]] as const) {
      const a = [ox, oy], b = [ox + s, oy], t = [ox + s / 2, oy + h / 2];
      const g = [ox + s / 2, oy + q];
      const t2 = [ox + (3 * s) / 2, oy + h / 2], g2 = [ox + s, oy + 2 * q];
      const L = (m: number[], n: number[]) => (d += `M${f(m[0])} ${f(m[1])}L${f(n[0])} ${f(n[1])}`);
      L(a, b); L(a, t); L(b, t); L(a, g); L(b, g); L(t, g);
      L(b, g2); L(t, g2); L(t2, g2);
      L([ox - s / 2, oy + h / 2], [ox, oy + 2 * q]); L(t, [ox, oy + 2 * q]); L(a, [ox, oy + 2 * q]);
    }
    w = s;
  }
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse" x="50%" y="50%">
          <path d={d} fill="none" stroke="currentColor" strokeWidth={strokeWidth} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Six rosettes drawn from the same compass-and-ruler geometry. Used as service emblems. */
const rosettes: [points: number, step: number, inner: number][] = [
  [8, 3, 8], [6, 2, 12], [12, 5, 6], [10, 3, 5], [8, 2, 4], [12, 4, 12],
];
export function Rosette({ index, className = "" }: { index: number; className?: string }) {
  const [n, step, inner] = rosettes[index % rosettes.length];
  const at = (k: number, r: number, count = n) => {
    const a = (2 * Math.PI * k) / count - Math.PI / 2;
    return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
  };
  const star = Array.from({ length: n }, (_, k) => `M${at(k, 44)}L${at(k + step, 44)}`).join("");
  const rays = Array.from({ length: inner }, (_, k) => `M50 50L${at(k + 0.5, 15, inner)}`).join("");
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="1.1">
      <circle cx="50" cy="50" r="48" />
      <circle cx="50" cy="50" r="44" strokeWidth=".6" />
      <path d={star} />
      <path d={rays} strokeWidth=".8" />
    </svg>
  );
}
