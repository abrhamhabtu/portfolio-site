/** Small, dependency-free fuzzy scorer for the command palette. Higher is better; 0 = no match. */
export function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const t = text.toLowerCase();
  const idx = t.indexOf(q);
  if (idx === 0) return 100 - Math.min(t.length, 50) / 10;
  if (idx > 0) return (t[idx - 1] === " " ? 80 : 60) - idx / 10;
  // Subsequence match.
  let ti = 0;
  let gaps = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return 0;
    gaps += found - ti;
    ti = found + 1;
  }
  return Math.max(1, 40 - gaps);
}
