import { MARKS } from "@/data/landmarks";
import { PROJECTS, REGIONS, WORLD } from "@/data/realm";
import { FIELD, GATES, MAIN, PLAZA, ROOFS, WALL, wallDistance, type P } from "./city";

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
  spline([[66, -84], [54, -66], [44, -50], [37, -34], [39, -16], [35, 2], [32, 18], [35, 34], [29, 48], [25, 62], [24, 78], [16, 94], [18, 114]]),
  spline([[118, -62], [106, -48], [98, -34], [110, -14], [126, 0], [142, 4], [164, 0]]),
];
const main = MAIN.map((r) => spline(r.pts));
/** Every building has a lane from its door to the nearest street. */
const lanes: { x: number; z: number }[] = [...REGIONS, ...PROJECTS, ...MARKS.filter((m) => ["house", "craft", "plot", "mun"].includes(m.of))];
const lane = ({ x, z }: { x: number; z: number }): P[] => {
  let best = Infinity, to: P = [x, z]; for (const l of main) for (const q of l) { const d = (q[0] - x) ** 2 + (q[1] - z - 2) ** 2; if (d < best) { best = d; to = q; } }
  return spline([[x, z + 1], [(x + to[0]) / 2 + (hash(x + 300, z + 300) - 0.5) * 1.5, (z + 2.4 + to[1]) / 2], to]);
};
/** Drawn and walked in this order: streets and roads first, then the lanes. */
export const ROADS: { pts: P[]; w: number }[] = [...MAIN.map((r, i) => ({ pts: main[i], w: r.w })), ...lanes.map((p) => ({ pts: lane(p), w: 1.2 }))];
const FLATS = [...REGIONS, ...MARKS].filter((p) => wallDistance(p.x, p.z) < 0).map((p) => ({ x: p.x, z: p.z, r: Math.max(2.4, p.size * 0.9) }));

function rawHeight(x: number, z: number) {
  const ex = x / 153, ez = z / 105;
  const edge = 1 - Math.pow(Math.pow(Math.abs(ex), 3) + Math.pow(Math.abs(ez), 3), 1 / 3);
  const wob = (fbm(x * 0.045 + 40, z * 0.045 + 12) - 0.5) * 0.3;
  // A bay in the south-east and a bite out of the north-west.
  const coast = edge + wob - 0.2 * Math.exp(-((x - 132) ** 2 + (z - 84) ** 2) / 420) - 0.16 * Math.exp(-((x + 140) ** 2 + (z + 88) ** 2) / 500);
  const land = smooth(-0.02, 0.17, coast);
  let h = coast < 0 ? coast * 28 : 0.35 + land * 0.9;
  if (coast >= 0) {
    h += land * fbm(x * 0.06, z * 0.06) * 2.0;
    const ridge = 1 - Math.abs(noise(x * 0.085 + 3, z * 0.085 + 7) * 2 - 1);
    h += land * Math.exp(-((x - 112) ** 2 / 1100 + (z + 74) ** 2 / 360)) * (4 + ridge * ridge * 12);
    h += land * Math.exp(-((x + 146) ** 2 / 300 + (z + 34) ** 2 / 900)) * (2 + ridge * 6);
    h += land * 3.2 * Math.exp(-((x - 30) ** 2 / 600 + (z + 86) ** 2 / 90));
  }
  // The city stands on a low, level shelf.
  const d = wallDistance(x, z);
  return d > -9 ? lerp(h, 1.55 + noise(x * 0.05, z * 0.05) * 0.5, smooth(-9, -1.5, d)) : h;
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
    const [px, pz] = l[q], thin = (1 - smooth(0, 26, q)) * 3.2 + (wallDistance(px, pz) > -4 ? 0.9 : 0); // springs start narrow
    const ci = Math.round((px + WORLD.w / 2) / STEP), cj = Math.round((pz + WORLD.h / 2) / STEP);
    for (let j = cj - 12; j <= cj + 12; j++) for (let i = ci - 12; i <= ci + 12; i++) {
      if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
      const d = Math.hypot(i * STEP - WORLD.w / 2 - px, j * STEP - WORLD.h / 2 - pz) + thin, k = j * GW + i; if (d < near[k]) near[k] = d;
    }
  }
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * STEP - WORLD.w / 2, z = j * STEP - WORLD.h / 2, k = j * GW + i;
    let h = rawHeight(x, z);
    for (let q = 0; q < FLATS.length; q++) { const f = FLATS[q]; if (Math.abs(x - f.x) > f.r * 1.8 || Math.abs(z - f.z) > f.r * 1.8) continue; const d = (x - f.x) ** 2 + (z - f.z) ** 2; if (d < f.r * f.r * 3.2) h = lerp(flatH[q], h, smooth(f.r * 0.7, f.r * 1.75, Math.sqrt(d))); }
    const n = near[k]; if (n < 6) h = Math.min(h, lerp(-1.1, h, smooth(0.8, 5.5, n)));
    heights[k] = h;
  }
}

export function heightAt(x: number, z: number) {
  const fx = clamp((x + WORLD.w / 2) / STEP, 0, GW - 1.001), fz = clamp((z + WORLD.h / 2) / STEP, 0, GH - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * GW + i;
  return lerp(lerp(heights[k], heights[k + 1], u), lerp(heights[k + GW], heights[k + GW + 1], u), v);
}
export { GATES, WALL };
export const groundAt = (x: number, z: number) => Math.max(0.02, heightAt(x, z));

export function forestAt(x: number, z: number) {
  if (wallDistance(x, z) > -6) return 0;
  const f = fbm(x * 0.045 + 70, z * 0.045 + 31);
  const north = Math.exp(-((x + 20) ** 2 / 3000 + (z + 84) ** 2 / 500)) * 0.2;
  const west = Math.exp(-((x + 132) ** 2 / 500 + (z - 52) ** 2 / 700)) * 0.26, east = Math.exp(-((x - 124) ** 2 / 400 + (z - 14) ** 2 / 500)) * 0.2;
  return smooth(0.52, 0.66, f + north + west + east);
}
export function fieldAt(x: number, z: number) {
  const d = wallDistance(x, z); if (d > -4 || d < -30) return 0;
  return (z > 40 || x < -70) && noise(x * 0.1, z * 0.1) > 0.4 ? 1 : 0;
}

// --- The houses nobody has asked about --------------------------------------

export interface House { art: string; x: number; z: number; h: number; flip: number }
let houses: House[] | null = null;
/** Fills the city: along the streets first, then the yards behind. `few` leaves out nearly half, for phones. */
export function buildHouses(few = false): House[] {
  if (houses) return houses; buildTerrain();
  const out: House[] = [], R = rng(1421), quarters = REGIONS.filter((r) => r.city), stand = [...REGIONS, ...PROJECTS, ...MARKS].filter((p) => wallDistance(p.x, p.z) > -3);
  // Distance to the nearest road, kept on a one unit grid.
  const near = new Float32Array(WORLD.w * WORLD.h).fill(9);
  for (const r of ROADS) for (const [px, pz] of r.pts) { const ci = Math.round(px + WORLD.w / 2), cj = Math.round(pz + WORLD.h / 2); for (let j = cj - 5; j <= cj + 5; j++) for (let i = ci - 5; i <= ci + 5; i++) { if (i < 0 || j < 0 || i >= WORLD.w || j >= WORLD.h) continue; const k = j * WORLD.w + i, d = Math.hypot(i - WORLD.w / 2 - px, j - WORLD.h / 2 - pz) - r.w / 2; if (d < near[k]) near[k] = d; } }
  const put = (x: number, z: number) => {
    if (wallDistance(x, z) < 2.8 || heightAt(x, z) < 0.9 || heightAt(x, z + 1.5) < 0.6 || near[Math.round(z + WORLD.h / 2) * WORLD.w + Math.round(x + WORLD.w / 2)] < 1) return;
    if ((x - PLAZA.x) ** 2 + (z - PLAZA.z) ** 2 < (PLAZA.r + 1) ** 2 || (x > FIELD.x0 - 2 && x < FIELD.x1 + 2 && z > FIELD.z0 - 1 && z < FIELD.z1 + 3)) return;
    // Leave the ground in front of a sign clear, and more of it than behind.
    for (const p of stand) { const dz = z - p.z, r = p.size * 0.42 + 1.6; if ((x - p.x) ** 2 + (dz > 0 ? dz * 0.72 : dz * 1.2) ** 2 < r * r) return; }
    for (const h of out) if ((h.x - x) ** 2 + ((h.z - z) * 1.2) ** 2 < 6.6) return;
    let q = quarters[0], bd = Infinity; for (const r of quarters) { const d = (r.x - x) ** 2 + (r.z - z) ** 2; if (d < bd) { bd = d; q = r; } }
    const burnt = (x - 15) ** 2 + (z - 45) ** 2 < 150, set = burnt ? ["ruin1", "ruin2", "ruin3", "c_old1"] : ROOFS[q.id], art = set[(R() * set.length) | 0];
    if (few && R() < 0.45) return;
    out.push({ art, x, z, h: (burnt ? 2.8 : art.startsWith("c_tall") ? 5.2 : 3.9) + R() * 1.2, flip: R() < 0.5 ? -1 : 1 });
  };
  for (const r of ROADS) for (let i = 0; i < r.pts.length - 1; i += 2) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], l = Math.hypot(bx - ax, bz - az) || 1, o = r.w / 2 + 1.9; for (const s of [-1, 1]) put(ax - ((bz - az) / l) * o * s, az + ((bx - ax) / l) * o * s); }
  for (let z = -46; z < 64; z += 2.8) for (let x = -82; x < 90; x += 2.8) put(x + (R() - 0.5) * 1.4, z + (R() - 0.5) * 1.4);
  return (houses = out);
}

// --- Finding the way -------------------------------------------------------

const CELL = 2, CW = WORLD.w / CELL, CH = WORLD.h / CELL;
let cost: Float32Array | null = null;
function costs() {
  if (cost) return cost;
  cost = new Float32Array(CW * CH); const cell = (v: number, w: number) => Math.floor((v + w / 2) / CELL);
  const road = new Uint8Array(CW * CH), built = new Uint8Array(CW * CH);
  for (const r of ROADS) for (const [x, z] of r.pts) for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) { const i = cell(x + dx, WORLD.w), j = cell(z + dz, WORLD.h); if (i >= 0 && j >= 0 && i < CW && j < CH) road[j * CW + i] = 1; }
  for (const h of buildHouses()) built[cell(h.z, WORLD.h) * CW + cell(h.x, WORLD.w)] = 1;
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const x = (i + 0.5) * CELL - WORLD.w / 2, z = (j + 0.5) * CELL - WORLD.h / 2, k = j * CW + i, h = heightAt(x, z);
    const slope = Math.abs(heightAt(x + 1, z) - heightAt(x - 1, z)) + Math.abs(heightAt(x, z + 1) - heightAt(x, z - 1));
    cost[k] = road[k] ? 0.55 : h < 0.12 || built[k] || Math.abs(wallDistance(x, z)) < 1.5 ? Infinity : 1.2 + slope * 0.7;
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
