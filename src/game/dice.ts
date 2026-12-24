/** Farkle, close to the way it is played in taverns. */
export const TARGET = 2000;
/** Score of a chosen set. 0 when any die in it does not count. */
export function score(d: number[]): number {
  if (!d.length) return 0; const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach((v) => c[v]++); const has = (a: number, b: number) => { for (let i = a; i <= b; i++) if (!c[i]) return false; return true; };
  let s = 0; if (has(1, 6)) { s = 1500; for (let i = 1; i <= 6; i++) c[i]--; } else if (has(1, 5)) { s = 500; for (let i = 1; i <= 5; i++) c[i]--; } else if (has(2, 6)) { s = 750; for (let i = 2; i <= 6; i++) c[i]--; }
  for (let v = 1; v <= 6; v++) { if (c[v] >= 3) { s += (v === 1 ? 1000 : v * 100) * 2 ** (c[v] - 3); c[v] = 0; } }
  s += c[1] * 100 + c[5] * 50; return c[2] || c[3] || c[4] || c[6] ? 0 : s;
}
/** The best subset of a roll, as indexes. Ties go to the smaller set, which leaves more dice to throw. */
export function best(roll: number[]): { pick: number[]; pts: number } {
  let b = { pick: [] as number[], pts: 0 };
  for (let m = 1; m < 1 << roll.length; m++) { const pick = roll.map((_, i) => i).filter((i) => m & (1 << i)), pts = score(pick.map((i) => roll[i])); if (pts > b.pts || (pts === b.pts && pts && pick.length < b.pick.length)) b = { pick, pts }; }
  return b;
}
export const bust = (roll: number[]) => best(roll).pts === 0;
export const roll = (n: number) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6));
