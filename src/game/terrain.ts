import { PROJECTS, REGIONS, WORLD } from "@/data/realm";

/** The lie of the land. Pure and seeded, so the same place is always in the same place. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x: number, y: number) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), u), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), u), v);
}
const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 5) * 0.17;

type P = [number, number];
/** Catmull-Rom through control points. */
export function spline(pts: P[], step = 1.2): P[] {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export const RIVERS = [
  spline([[40, -50], [34, -40], [27, -30], [24, -14], [27, 2], [33, 15], [46, 23], [58, 32], [62, 46], [66, 72]]),
  spline([[-34, -30], [-30, -18], [-40, -8], [-52, 2], [-56, 12], [-50, 24], [-46, 40], [-50, 72]]),
];
export const ROADS = [
  spline([[0, 0], [12, 1], [26, 1], [40, 7], [52, 9], [56, 9]]),                 // keep - tourney
  spline([[0, 0], [-10, 5], [-20, 12], [-30, 16]]),                              // keep - tavern
  spline([[-30, 16], [-36, 4], [-40, -8], [-48, -20], [-57, -32]]),              // tavern - scriptorium
  spline([[-30, 16], [-42, 21], [-54, 23], [-64, 27], [-72, 29]]),               // tavern - outlands
  spline([[0, 0], [4, 12], [10, 22], [14, 33], [14, 43]]),                       // keep - city
  spline([[14, 33], [24, 37], [34, 34], [42, 33]]),                              // city - ravens
  spline([[42, 33], [45, 27], [47, 20], [52, 9]]),                               // ravens - tourney
  spline([[0, 0], [-7, -12], [-4, -28], [2, -42], [6, -51]]),                    // keep - hall
  spline([[2, -40], [16, -37], [30, -34], [46, -36], [56, -40], [62, -43]]),     // hall - forge
  spline([[62, -43], [70, -28], [68, -12], [62, 0], [56, 9]]),                   // forge - tourney
  ...PROJECTS.map((p) => { const r = REGIONS.find((q) => q.id === p.region)!; return spline([[r.x, r.z + 3], [(r.x + p.x) / 2 + (hash(p.x + 200, p.z + 200) - 0.5) * 5, (r.z + 3 + p.z) / 2 + 1], [p.x, p.z + 1.2]]); }),
];
const FLATS = [...REGIONS.map((r) => ({ x: r.x, z: r.z, r: r.size * 0.9 })), ...PROJECTS.map((p) => ({ x: p.x, z: p.z, r: 4 }))];

function distTo(lines: P[][], x: number, z: number, max: number) {
  let best = max * max;
  for (const l of lines) for (let i = 0; i < l.length; i++) { const dx = l[i][0] - x, dz = l[i][1] - z, d = dx * dx + dz * dz; if (d < best) best = d; }
  return Math.sqrt(best);
}

function rawHeight(x: number, z: number) {
  const ex = x / 110, ez = z / 70;
  const edge = 1 - Math.pow(Math.pow(Math.abs(ex), 3) + Math.pow(Math.abs(ez), 3), 1 / 3);
  const wob = (fbm(x * 0.05 + 40, z * 0.05 + 12) - 0.5) * 0.34;
  let coast = edge + wob;
  // An island off the west and a bay in the south-east.
  coast -= 0.22 * Math.exp(-((x - 92) ** 2 + (z - 52) ** 2) / 300);
  const land = smooth(-0.02, 0.22, coast);
  let h = coast < 0 ? coast * 22 : 0.35 + land * 0.9;
  if (coast >= 0) {
    h += land * fbm(x * 0.06, z * 0.06) * 2.0;
    const ridge = 1 - Math.abs(noise(x * 0.085 + 3, z * 0.085 + 7) * 2 - 1);
    const mt = Math.exp(-((x - 68) ** 2 / 900 + (z + 50) ** 2 / 330));
    h += land * mt * (4 + ridge * ridge * 12);
    const west = Math.exp(-((x + 92) ** 2 / 380 + (z + 18) ** 2 / 700));
    h += land * west * (2 + ridge * 6);
    h += land * 3.4 * Math.exp(-((x - 6) ** 2 / 500 + (z + 58) ** 2 / 90));
  }
  return h;
}

const STEP = 0.5;
export const GW = WORLD.w / STEP + 1, GH = WORLD.h / STEP + 1;
export const heights = new Float32Array(GW * GH);
const flatH = FLATS.map((f) => Math.max(0.9, rawHeight(f.x, f.z)));

/** Fills the height grid. Takes a fraction of a second; call once before use. */
let built = false;
export function buildTerrain() {
  if (built) return; built = true;
  const near = new Float32Array(GW * GH).fill(9);
  for (const l of RIVERS) for (let q = 0; q < l.length; q++) {
    const [px, pz] = l[q], thin = (1 - smooth(0, 26, q)) * 3.2; // springs start narrow
    const ci = Math.round((px + WORLD.w / 2) / STEP), cj = Math.round((pz + WORLD.h / 2) / STEP);
    for (let j = cj - 12; j <= cj + 12; j++) for (let i = ci - 12; i <= ci + 12; i++) {
      if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
      const d = Math.hypot(i * STEP - WORLD.w / 2 - px, j * STEP - WORLD.h / 2 - pz) + thin, k = j * GW + i; if (d < near[k]) near[k] = d;
    }
  }
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * STEP - WORLD.w / 2, z = j * STEP - WORLD.h / 2, k = j * GW + i;
    let h = rawHeight(x, z);
    for (let q = 0; q < FLATS.length; q++) { const f = FLATS[q], d = (x - f.x) ** 2 + (z - f.z) ** 2; if (d < f.r * f.r * 3.2) h = lerp(flatH[q], h, smooth(f.r * 0.7, f.r * 1.75, Math.sqrt(d))); }
    const n = near[k]; if (n < 6) h = Math.min(h, lerp(-1.1, h, smooth(0.8, 5.5, n)));
    heights[k] = h;
  }
}

export function heightAt(x: number, z: number) {
  const fx = clamp((x + WORLD.w / 2) / STEP, 0, GW - 1.001), fz = clamp((z + WORLD.h / 2) / STEP, 0, GH - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * GW + i;
  return lerp(lerp(heights[k], heights[k + 1], u), lerp(heights[k + GW], heights[k + GW + 1], u), v);
}
export const groundAt = (x: number, z: number) => Math.max(0.02, heightAt(x, z));

export function forestAt(x: number, z: number) {
  const f = fbm(x * 0.045 + 70, z * 0.045 + 31);
  const north = Math.exp(-((x + 60) ** 2 / 1100 + (z + 38) ** 2 / 500)) * 0.34;
  const west = Math.exp(-((x + 84) ** 2 / 500 + (z - 40) ** 2 / 300)) * 0.2;
  return smooth(0.52, 0.66, f + north + west);
}
export function fieldAt(x: number, z: number) {
  const near = Math.exp(-((x - 0) ** 2 / 500 + (z - 16) ** 2 / 260)) + Math.exp(-((x + 26) ** 2 / 180 + (z - 26) ** 2 / 160));
  return near > 0.32 && noise(x * 0.12, z * 0.12) > 0.35 ? 1 : 0;
}

// --- Finding the way -------------------------------------------------------

const CELL = 2, CW = WORLD.w / CELL, CH = WORLD.h / CELL;
let cost: Float32Array | null = null;
function costs() {
  if (cost) return cost;
  cost = new Float32Array(CW * CH);
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const x = (i + 0.5) * CELL - WORLD.w / 2, z = (j + 0.5) * CELL - WORLD.h / 2;
    const road = distTo(ROADS, x, z, 3) < 1.5, h = heightAt(x, z);
    const slope = Math.abs(heightAt(x + 1, z) - heightAt(x - 1, z)) + Math.abs(heightAt(x, z + 1) - heightAt(x, z - 1));
    cost[j * CW + i] = road ? 0.55 : h < 0.12 ? Infinity : 1.2 + slope * 0.7;
  }
  return cost;
}
export function walkable(x: number, z: number) {
  const i = Math.floor((x + WORLD.w / 2) / CELL), j = Math.floor((z + WORLD.h / 2) / CELL);
  return i >= 0 && j >= 0 && i < CW && j < CH && costs()[j * CW + i] < Infinity;
}

/** A* over a coarse grid; roads are cheap. Returns null when there is no dry way. */
export function findPath(ax: number, az: number, bx: number, bz: number): P[] | null {
  const c = costs();
  const cell = (x: number, z: number) => clamp(Math.floor((z + WORLD.h / 2) / CELL), 0, CH - 1) * CW + clamp(Math.floor((x + WORLD.w / 2) / CELL), 0, CW - 1);
  const start = cell(ax, az), goal = cell(bx, bz);
  if (c[goal] === Infinity) return null;
  const g = new Float32Array(CW * CH).fill(Infinity), from = new Int32Array(CW * CH).fill(-1), done = new Uint8Array(CW * CH);
  const heap: [number, number][] = [];
  const push = (f: number, n: number) => { heap.push([f, n]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const gi = goal % CW, gj = (goal / CW) | 0;
  g[start] = 0; push(0, start);
  while (heap.length) {
    const [, n] = pop(); if (done[n]) continue; done[n] = 1;
    if (n === goal) break;
    const i = n % CW, j = (n / CW) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= CW || b >= CH) continue;
      const m = b * CW + a; if (done[m] || c[m] === Infinity) continue;
      if (di && dj && (c[j * CW + a] === Infinity || c[b * CW + i] === Infinity)) continue;
      const ng = g[n] + c[m] * (di && dj ? 1.414 : 1);
      if (ng < g[m]) { g[m] = ng; from[m] = n; push(ng + Math.hypot(a - gi, b - gj) * 0.55, m); }
    }
  }
  if (from[goal] < 0 && goal !== start) return null;
  const cells: P[] = [[bx, bz]];
  for (let n = from[goal]; n >= 0 && n !== start; n = from[n]) cells.push([((n % CW) + 0.5) * CELL - WORLD.w / 2, (((n / CW) | 0) + 0.5) * CELL - WORLD.h / 2]);
  cells.push([ax, az]); cells.reverse();
  const thin = cells.filter((_, i) => i === 0 || i === cells.length - 1 || i % 2 === 0);
  return spline(thin, 1);
}
