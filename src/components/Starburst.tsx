import { cx } from "../lib/cx";

const RAYS = 12;
// Alternating ray lengths give the hand-drawn "clay starburst" feel.
const LENGTHS = [1, 0.78, 0.94, 0.72, 1, 0.82, 0.9, 0.74, 0.98, 0.8, 0.92, 0.76];

/** Clay starburst accent mark (decorative). */
export function Starburst({ size = 32, className, spin = false }: { size?: number; className?: string; spin?: boolean }) {
  const rays = Array.from({ length: RAYS }, (_, i) => {
    const angle = (i / RAYS) * Math.PI * 2 - Math.PI / 2;
    const inner = 3.2;
    const outer = 3.2 + 8.6 * LENGTHS[i]!;
    const r = (n: number) => Math.round(n * 100) / 100;
    return { x1: r(12 + Math.cos(angle) * inner), y1: r(12 + Math.sin(angle) * inner), x2: r(12 + Math.cos(angle) * outer), y2: r(12 + Math.sin(angle) * outer) };
  });
  return (
    <svg className={cx("starburst", spin && "starburst--spin", className)} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
        {rays.map((r, i) => (
          <line key={i} {...r} />
        ))}
      </g>
    </svg>
  );
}
