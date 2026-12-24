/** Seats per bench, front to back, with at least four chairs left empty. */
export function benches(taken: number) {
  const rows: number[] = [];
  for (let left = Math.max(taken + 4, 12), size = 5; left > 0; size += 2) { rows.push(size); left -= size; }
  return rows;
}

/** Seat centres in percent of a chamber 1.9 times as wide as it is tall. */
export function seating(rows: number[]) {
  const step = 1 / Math.max(1, rows.length - 1);
  return rows.flatMap((size, r) => Array.from({ length: size }, (_, i) => { const a = Math.PI * (0.05 + 0.9 * (i / (size - 1))); return { x: 50 - Math.cos(a) * (23 + 22 * r * step), y: 95 - Math.sin(a) * (42 + 42 * r * step) }; }));
}

/** Chair width in percent of the chamber: as wide as fits with a gap, up to 8. */
export function chair(seats: { x: number; y: number }[]) {
  let gap = 9;
  seats.forEach((a, i) => seats.slice(i + 1).forEach((b) => { gap = Math.min(gap, Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y) / 1.9)); }));
  return gap * 0.88;
}
