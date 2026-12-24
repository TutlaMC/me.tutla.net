import * as THREE from "three";
import ART from "@/data/art.json";
import type { Mark } from "@/data/landmarks";
import { atlasUrl } from "@/data/pic";
import { MARGINALIA, PROJECTS, REGIONS, WORLD, type RegionId } from "@/data/realm";
import { FIELD, GATES, PLAZA, WALL, WASH, wallDistance } from "./city";
import { GH, GW, ROADS, buildHouses, buildTerrain, clamp, fieldAt, findPath, forestAt, groundAt, heightAt, heights, type House, lerp, rng, smooth, walkable } from "./terrain";
import { cutFrag, cutVert, fallFrag, fallVert, glowFrag, glowVert, terrainFrag, terrainVert, wallFrag, wallVert } from "./shaders";

type Art = { face: number; w: number; h: number; p?: number; uv?: number[] };
const art = ART as unknown as Record<string, Art>;

export type Weather = "clear" | "rain" | "snow" | "fog";
export type Place = { id: string; name: string; type: "region" | "project" | "mark" | "margin" | "pin"; x: number; z: number; size: number; region?: RegionId };

export interface EngineEvents {
  near(place: Place | null): void;
  arrive(place: Place): void;
  discover(id: string): void;
  pick(place: Place): void;
  riding(place: Place | null): void;
  pin(x: number, z: number): void;
  blocked(): void;
  step(): void;
  hour(h: number): void;
}

/** One paper cutout. Dynamic ones are rewritten every frame. */
interface Cut { art: string; x: number; y: number; z: number; h: number; sway?: number; flip?: number; lean?: number; phase?: number; kind?: number; page?: number; sy?: number }

const FLAG = 1, AIR = 2;
const SKY: [number, number[], number][] = [ // hour, tint, night
  [0, [0.30, 0.36, 0.58], 1], [4.5, [0.32, 0.37, 0.58], 1], [6.2, [0.92, 0.72, 0.62], 0.45], [8, [1.02, 0.97, 0.90], 0], [13, [1.05, 1.03, 0.98], 0],
  [17, [1.05, 0.95, 0.80], 0], [19, [0.98, 0.64, 0.46], 0.4], [21, [0.36, 0.38, 0.60], 0.95], [24, [0.30, 0.36, 0.58], 1],
];

class Batch {
  geo = new THREE.InstancedBufferGeometry();
  pos: THREE.InstancedBufferAttribute; size: THREE.InstancedBufferAttribute; uv: THREE.InstancedBufferAttribute; fx: THREE.InstancedBufferAttribute; kind: THREE.InstancedBufferAttribute;
  n = 0;
  constructor(cap: number, dynamic: boolean) {
    const mk = (s: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s); if (dynamic) a.setUsage(THREE.DynamicDrawUsage); return a; };
    this.geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3));
    this.geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
    this.geo.setIndex([0, 1, 2, 0, 2, 3]);
    this.geo.setAttribute("iPos", (this.pos = mk(3))); this.geo.setAttribute("iSize", (this.size = mk(2))); this.geo.setAttribute("iUv", (this.uv = mk(4)));
    this.geo.setAttribute("iFx", (this.fx = mk(4))); this.geo.setAttribute("iKind", (this.kind = mk(2)));
    this.geo.instanceCount = 0;
  }
  reset() { this.n = 0; }
  add(c: Cut) {
    const i = this.n, a = art[c.art]; if (i >= this.pos.count) return;
    const aspect = c.page === 2 ? 0.8 : a.uv![2] / a.uv![3];
    this.pos.setXYZ(i, c.x, c.y, c.z); this.size.setXY(i, c.h * aspect, c.h * (c.sy ?? 1));
    if (c.page === 2) this.uv.setXYZW(i, 0, 0, 1, 1); else this.uv.setXYZW(i, a.uv![0], a.uv![1], a.uv![2], a.uv![3]);
    this.fx.setXYZW(i, c.sway ?? 0, c.flip ?? 1, c.lean ?? 0, c.phase ?? 0); this.kind.setXY(i, c.page ?? a.p!, c.kind ?? 0); this.n++;
  }
  flush() { this.geo.instanceCount = this.n; for (const a of [this.pos, this.size, this.uv, this.fx, this.kind]) a.needsUpdate = true; }
}

interface Walker { art: string; h: number; hx: number; hz: number; r: number; x: number; z: number; tx: number; tz: number; wait: number; speed: number; flip: number; hop: number }

export class Engine {
  places: Place[];
  labels = new Map<string, HTMLElement>();
  rider = { x: -101, z: 11, vx: 0, vz: 0, flip: 1, lean: 0, hop: 0, moving: false };
  cam = { x: -101, z: 11, zoom: 1, zoomTo: 1, yaw: 0, yawTo: 0, follow: true };
  hour = 10; clock = true; weather: Weather = "clear"; windy = 0;
  paused = false; calm = false;
  pins: { id: string; x: number; z: number }[] = [];
  seen = new Set<string>(); foundMargins = new Set<string>();
  fps = 60; private marks: Mark[];
  /** While the title card covers the lower half of a tall screen, the map sits above it. */
  titled = true; private raise = 0;
  /** Projects lit up from the Guildhall anvil. */
  beacons: string[] = []; private few: boolean;

  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private camera = new THREE.PerspectiveCamera(38, 1, 1, 900);
  private U: Record<string, THREE.IUniform>; private live = new Batch(420, true); private still = new Batch(3600, false);
  private walkers: Walker[] = []; private path: [number, number][] = []; private target: Place | null = null;
  private keys = new Set<string>(); private raf = 0; private last = 0; private t = 0; private dead = false;
  private fogCtx: CanvasRenderingContext2D; private fogTex: THREE.CanvasTexture; private trail: number[] = []; private lastReveal = [999, 999];
  private pointers = new Map<number, { x: number; y: number }>(); private drag = { moved: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, button: 0, pinch: 0, angle: 0, hold: 0 };
  private near: Place | null = null; private fall = 0; private snow = 0; private wet = 0; private haze = 0; private ratio: number; private slow = 0;
  private route: THREE.Points; private routeGeo = new THREE.BufferGeometry(); private armsTex: THREE.CanvasTexture; private v = new THREE.Vector3(); private stepAt = 0; private lastHour = -1;
  private off: (() => void)[] = []; private flash = 0; private W = 1; private H = 1;
  onLoad: Promise<void>;

  constructor(private canvas: HTMLCanvasElement, private ev: EngineEvents, opts: { marks: Mark[]; trail?: number[]; seen?: string[]; margins?: string[]; calm?: boolean; pos?: [number, number] }) {
    this.few = matchMedia("(pointer:coarse)").matches; buildTerrain(); const houses = buildHouses(this.few);
    this.calm = !!opts.calm; this.marks = opts.marks;
    this.places = [
      ...REGIONS.map((q): Place => ({ id: q.id, name: q.name, type: "region", x: q.x, z: q.z, size: q.size, region: q.id })),
      ...PROJECTS.map((q): Place => ({ id: q.id, name: q.name, type: "project", x: q.x, z: q.z, size: q.size, region: q.region })),
      ...opts.marks.map((q): Place => ({ id: q.id, name: q.name, type: "mark", x: q.x, z: q.z, size: q.size, region: q.opens?.region })),
      ...MARGINALIA.map((q): Place => ({ id: q.id, name: q.name, type: "margin", x: q.x, z: q.z, size: 2.4 })),
    ];
    opts.seen?.forEach((s) => this.seen.add(s)); opts.margins?.forEach((s) => this.foundMargins.add(s));
    if (opts.pos && walkable(...opts.pos)) { this.rider.x = this.cam.x = opts.pos[0]; this.rider.z = this.cam.z = opts.pos[1]; }

    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", stencil: false });
    this.ratio = Math.min(window.devicePixelRatio || 1, matchMedia("(pointer:coarse)").matches ? 1.5 : 2);
    this.r.setPixelRatio(this.ratio); this.r.setClearColor(0x1d1610); this.r.outputColorSpace = THREE.LinearSRGBColorSpace;

    // Fog of war: a small canvas that fills in as you ride.
    const fc = document.createElement("canvas"); fc.width = WORLD.w; fc.height = WORLD.h; this.fogCtx = fc.getContext("2d", { willReadFrequently: true })!;
    this.fogCtx.fillStyle = "#000"; this.fogCtx.fillRect(0, 0, fc.width, fc.height); this.fogCtx.globalCompositeOperation = "lighten";
    this.fogTex = new THREE.CanvasTexture(fc); this.fogTex.colorSpace = THREE.NoColorSpace; this.fogTex.generateMipmaps = false; this.fogTex.minFilter = THREE.LinearFilter;
    const arms = document.createElement("canvas"); arms.width = 128; arms.height = 160; this.armsTex = new THREE.CanvasTexture(arms); this.armsTex.flipY = false;

    const lights = Array.from({ length: 16 }, () => new THREE.Vector4(0, -99, 0, 0));
    REGIONS.forEach((q, i) => lights[i + 1].set(q.x, groundAt(q.x, q.z) + 1.5, q.z + 2, 1.25));
    [["manhunt", 13], ["home", 14], ["tuskcord", 15]].forEach(([id, i]) => { const p = PROJECTS.find((q) => q.id === id)!; lights[i as number].set(p.x, groundAt(p.x, p.z) + 1.2, p.z + 1.5, 0.9); });
    this.U = {
      uTime: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uNight: { value: 0 }, uLights: { value: lights }, uHaze: { value: new THREE.Vector3(0.8, 0.72, 0.55) }, uHazeFar: { value: 220 }, uFlat: { value: 1 }, uShow: { value: 1 },
      uFog: { value: this.fogTex }, uMask: { value: this.mask() }, uCity: { value: this.paving() }, uWashAt: { value: WASH.map((w) => new THREE.Vector2(w[0], w[1])) }, uWash: { value: WASH.map((w) => new THREE.Vector3(w[2], w[3], w[4])) }, uPeep: { value: new THREE.Vector4(0, 0, -99, 1) }, uWorld: { value: new THREE.Vector2(WORLD.w, WORLD.h) }, uSnow: { value: 0 }, uWet: { value: 0 }, uCursor: { value: new THREE.Vector3() },
      uRight: { value: new THREE.Vector3(1, 0, 0) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uSunDir: { value: new THREE.Vector3(0.7, 0, -0.4) }, uWind: { value: 0.2 },
      uA0: { value: null }, uA1: { value: null }, uArms: { value: this.armsTex },
      uScale: { value: 800 }, uCentre: { value: new THREE.Vector3() }, uFall: { value: 0 }, uSnowing: { value: 0 }, uBox: { value: 60 },
    };
    this.ground(); this.walls(); this.scatter(houses); this.populate();
    this.route = this.buildRoute(); this.glows(houses); this.fallout();
    if (opts.trail?.length) for (let i = 0; i < opts.trail.length; i += 2) this.reveal(opts.trail[i], opts.trail[i + 1], 24);
    this.reveal(this.rider.x, this.rider.z, 34);

    const loader = new THREE.TextureLoader();
    this.onLoad = Promise.all([0, 1].map(async (i) => {
      const t = await loader.loadAsync(atlasUrl(i, this.few));
      t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; this.U[`uA${i}`].value = t;
    })).then(() => undefined);
    this.input(); this.resize(); const measure = () => { for (const l of this.labels.values()) delete l.dataset.w; }; document.fonts.addEventListener("loadingdone", measure); this.off.push(() => document.fonts.removeEventListener("loadingdone", measure));
    const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas); this.off.push(() => ro.disconnect());
    this.cam.zoom = this.cam.zoomTo = 1;
    this.raf = requestAnimationFrame(this.frame);
  }

  // --- Building --------------------------------------------------------------

  private mask() {
    const s = this.few ? 3 : 5, c = document.createElement("canvas"); c.width = WORLD.w * s; c.height = WORLD.h * s; const g = c.getContext("2d")!;
    g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
    // Woods and fields, sampled coarsely and blurred by the upscale.
    const lo = document.createElement("canvas"); lo.width = WORLD.w; lo.height = WORLD.h; const lg = lo.getContext("2d")!, im = lg.createImageData(lo.width, lo.height);
    for (let j = 0; j < lo.height; j++) for (let i = 0; i < lo.width; i++) { const k = (j * lo.width + i) * 4, x = i - WORLD.w / 2, z = j - WORLD.h / 2; im.data[k + 1] = forestAt(x, z) * 255; im.data[k + 2] = fieldAt(x, z) * 255; im.data[k + 3] = 255; }
    lg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(lo, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "lighter"; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#f00";
    ROADS.forEach(({ pts: road, w: wide }) => {
      for (const [w, a] of [[wide * 1.35 + 0.6, 0.35], [wide, 0.45]] as const) { g.globalAlpha = a; g.lineWidth = w * s; g.beginPath(); road.forEach(([x, z], k) => { const px = (x + WORLD.w / 2) * s, py = (z + WORLD.h / 2) * s; if (k) g.lineTo(px, py); else g.moveTo(px, py); }); g.stroke(); }
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
  }

  /** Red: inside the walls. Green: cobbled squares. Blue: grass. */
  private paving() {
    const s = 3, c = document.createElement("canvas"); c.width = WORLD.w * s; c.height = WORLD.h * s; const g = c.getContext("2d")!, X = (x: number) => (x + WORLD.w / 2) * s, Z = (z: number) => (z + WORLD.h / 2) * s;
    g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "lighter"; g.fillStyle = "#f00"; g.beginPath(); WALL.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.fill();
    const disc = (x: number, z: number, r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(X(x), Z(z), r * s, r * 0.8 * s, 0, 0, 7); g.fill(); };
    disc(PLAZA.x, PLAZA.z, PLAZA.r, "#0f0"); disc(-54, -21, 6.5, "#0f0"); disc(6, -25, 5, "#0f0"); disc(-20, 38, 4.5, "#0f0");
    g.fillStyle = "#00f"; g.beginPath(); g.roundRect(X(FIELD.x0), Z(FIELD.z0), (FIELD.x1 - FIELD.x0) * s, (FIELD.z1 - FIELD.z0) * s, 9); g.fill(); disc(-22, 53, 5, "#00f"); disc(-70, 6, 4, "#00f"); disc(28, 27, 4, "#00f");
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
  }

  /** The curtain wall, open at the gates and standing in the water where the river passes. */
  private walls() {
    const pos: number[] = [], nor: number[] = [], at: number[] = [], idx: number[] = [], T = 0.75, TOP = 4.7;
    const quad = (p: number[][], n: number[], a: number[][]) => { const k = pos.length / 3; p.forEach((q, i) => { pos.push(...q); nor.push(...n); at.push(...a[i]); }); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    WALL.forEach((a, i) => {
      const b = WALL[(i + 1) % WALL.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz, nz = -ux, from = GATES.includes(i) ? 3.4 : 0, to = L - (GATES.includes((i + 1) % WALL.length) ? 3.4 : 0);
      // A box from s to e along this stretch, between offsets o0 and o1 across it.
      const box = (s: number, e: number, o0: number, o1: number, y0: number, y1: number) => {
        const P = (d: number, o: number, y: number) => [a[0] + ux * d + nx * o, y, a[1] + uz * d + nz * o];
        quad([P(s, o1, y0), P(e, o1, y0), P(e, o1, y1), P(s, o1, y1)], [nx, 0, nz], [[s, y0], [e, y0], [e, y1], [s, y1]]);
        quad([P(e, o0, y0), P(s, o0, y0), P(s, o0, y1), P(e, o0, y1)], [-nx, 0, -nz], [[e, y0], [s, y0], [s, y1], [e, y1]]);
        quad([P(s, o0, y1), P(s, o1, y1), P(e, o1, y1), P(e, o0, y1)], [0, 1, 0], [[s, o0], [s, o1], [e, o1], [e, o0]]);
        quad([P(s, o0, y0), P(s, o1, y0), P(s, o1, y1), P(s, o0, y1)], [-ux, 0, -uz], [[o0, y0], [o1, y0], [o1, y1], [o0, y1]]);
        quad([P(e, o1, y0), P(e, o0, y0), P(e, o0, y1), P(e, o1, y1)], [ux, 0, uz], [[o1, y0], [o0, y0], [o0, y1], [o1, y1]]);
      };
      box(from, to, -T, T, -1, TOP); const n = Math.floor((to - from) / 1.9), g = (to - from) / n; for (let k = 0; k < n; k++) { const s = from + (k + 0.22) * g; box(s, s + g * 0.56, T - 0.32, T, TOP, TOP + 0.75); box(s, s + g * 0.56, -T, -T + 0.32, TOP, TOP + 0.75); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("aAt", new THREE.Float32BufferAttribute(at, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: wallVert, fragmentShader: wallFrag, uniforms: this.U, side: THREE.DoubleSide })); m.frustumCulled = false; this.scene.add(m);
  }

  private ground() {
    const coarse = this.ratio < 1.6 && matchMedia("(pointer:coarse)").matches ? 2 : 1;
    const nx = (GW - 1) / coarse + 1, nz = (GH - 1) / coarse + 1, pos = new Float32Array(nx * nz * 3), raw = new Float32Array(nx * nz), idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, h = heights[j * coarse * GW + i * coarse]; pos[k * 3] = i * coarse * 0.5 - WORLD.w / 2; pos[k * 3 + 1] = Math.max(0, h); pos[k * 3 + 2] = j * coarse * 0.5 - WORLD.h / 2; raw[k] = h; }
    let q = 0; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + nx; idx[q++] = a; idx[q++] = b; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = b; idx[q++] = b + 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("raw", new THREE.BufferAttribute(raw, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: terrainVert, fragmentShader: terrainFrag, uniforms: this.U })); m.frustumCulled = false; this.scene.add(m);
    // Open sea past the edge of the sheet, seen only from down on the ground.
    const sea = new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2).translate(0, -0.25, 0); sea.setAttribute("raw", new THREE.BufferAttribute(new Float32Array(4).fill(-9), 1));
    const o = new THREE.Mesh(sea, m.material); o.frustumCulled = false; this.scene.add(o);
  }

  private scatter(houses: House[]) {
    const R = rng(1348), b = this.still;
    const clear = (x: number, z: number, r: number) => this.places.every((p) => (p.x - x) ** 2 + (p.z - z) ** 2 > (p.size * 0.55 + r) ** 2) && ROADS.every((l) => l.pts.every((p, i) => i % 2 || (p[0] - x) ** 2 + (p[1] - z) ** 2 > 3.4));
    for (const q of REGIONS) b.add({ art: q.art, x: q.x, y: groundAt(q.x, q.z), z: q.z, h: q.size, kind: FLAG });
    for (const q of PROJECTS) b.add({ art: q.art, x: q.x, y: groundAt(q.x, q.z), z: q.z, h: q.size, kind: FLAG });
    for (const q of this.marks) if (q.of !== "contact") b.add({ art: q.art, x: q.x, y: groundAt(q.x, q.z), z: q.z, h: q.size, kind: q.of === "house" || q.of === "craft" || q.of === "gate" ? FLAG : 0 });
    for (const q of houses) b.add({ art: q.art, /* a wide house is not also a tall one */ x: q.x, y: groundAt(q.x, q.z) - 0.05, z: q.z, h: q.h / Math.max(1, (art[q.art].w / art[q.art].h) * 0.95), flip: q.flip, kind: FLAG });
    WALL.forEach(([x, z], i) => { if (!GATES.includes(i)) b.add({ art: "walltower", x, y: groundAt(x, z) - 0.3, z: z + 0.3, h: 8, kind: FLAG }); });
    for (const [a, x, z, h] of [["well", 27, 27, 2.4], ["windmill", 24, 82, 7], ["windmill", -40, 82, 7], ["fire", -66, 18, 1.8], ["fire", -45, 41, 1.6], ["fire", -104, 57, 1.8], ["stall1", -5, 11, 2.2], ["stall2", 6, 18, 2.2], ["stall1", -4, 19, 2.2], ["stall2", 52, -10, 2], ["stall1", 76, 15, 2], ["c_wood2", -20, 84, 4], ["c_wood2", -84, 76, 4], ["c_wood2", 60, 80, 4], ["outlands", -76, 80, 3.4]] as const) b.add({ art: a, x, y: groundAt(x, z), z, h, kind: FLAG });
    b.add({ art: "rose", x: 134, y: 0.1, z: 88, h: 26, kind: FLAG }); b.add({ art: "seabeast", x: -124, y: 0.05, z: 98, h: 6, kind: FLAG });
    for (let i = 0; i < 70; i++) { const x = 78 + R() * 66, z = -100 + R() * 54, h = heightAt(x, z); if (h > 3 && clear(x, z, 3)) b.add({ art: ["mount1", "mount2", "mount1", "mount2", "mount3"][(R() * 5) | 0], x, y: h - 0.2, z, h: 3.4 + R() * 3, phase: R() * 6 }); }
    for (let i = 0; i < 34; i++) { const x = -156 + R() * 30, z = -66 + R() * 54, h = heightAt(x, z); if (h > 2.4 && clear(x, z, 3)) b.add({ art: R() < 0.6 ? "mount1" : "mount3", x, y: h - 0.2, z, h: 3 + R() * 2.6 }); }
    let trees = 0; const most = this.few ? 850 : 1700;
    for (let i = 0; i < 14000 && trees < most; i++) {
      const x = (R() - 0.5) * WORLD.w * 0.94, z = (R() - 0.5) * WORLD.h * 0.94, h = heightAt(x, z); if (h < 0.5 || h > 7) continue;
      const inside = wallDistance(x, z), f = forestAt(x, z);
      if (inside > -3.5) { if (inside < 3 || R() > 0.13 || houses.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 5)) continue; } else if (fieldAt(x, z) || R() > f * 0.95 + 0.035) continue;
      if (!clear(x, z, 1.2) || (Math.abs(x + 101) < 7 && z > 8 && z < 20)) continue;
      const kinds = z < -50 ? ["tree6", "tree7", "tree5", "tree11", "tree9"] : ["tree4", "tree8", "tree10", "tree1", "tree2", "tree3", "tree12"];
      b.add({ art: kinds[(R() * kinds.length) | 0], x, y: h - 0.05, z, h: 2.1 + R() * 1.7, sway: 1, flip: R() < 0.5 ? -1 : 1, phase: R() * 6.28 }); trees++;
    }
    b.flush(); this.batchMeshes(b);
  }

  private batchMeshes(b: Batch) {
    const mk = (shadow: number) => {
      const m = new THREE.Mesh(b.geo, new THREE.ShaderMaterial({ vertexShader: cutVert, fragmentShader: cutFrag, uniforms: { ...this.U, uShadow: { value: shadow } }, side: THREE.DoubleSide, transparent: !!shadow, depthWrite: !shadow, alphaToCoverage: !shadow }));
      m.frustumCulled = false; m.renderOrder = shadow ? 1 : 2; this.scene.add(m);
    };
    mk(1); mk(0);
  }

  private populate() {
    const R = rng(77);
    const folk = (names: string[], x: number, z: number, r: number, n: number, h = 1.9, speed = 1.1) => { for (let i = 0; i < n; i++) this.walkers.push({ art: names[i % names.length], h: h * (0.92 + R() * 0.16), hx: x, hz: z, r, x: x + (R() - 0.5) * r, z: z + (R() - 0.5) * r, tx: x, tz: z, wait: R() * 4, speed: speed * (0.7 + R() * 0.6), flip: 1, hop: R() * 6 }); };
    folk(["p_lord", "p_lady", "p_fiddle", "p_farmer", "p_friar", "p_lute", "p_queen"], 0, 14, 20, 14);
    folk(["p_monk", "p_friar", "p_scribe"], -53, -20, 16, 8); folk(["p_horn", "p_lady", "p_farmer", "p_lute"], 6, -23, 20, 9); folk(["p_horn", "p_guard"], -16, -22, 14, 4);
    folk(["p_knight", "p_fencer", "p_lord", "p_guard", "p_horn", "p_lady"], 65, 9, 24, 12); folk(["p_fiddle", "p_lute", "p_lady"], -20, 38, 12, 5);
    folk(["p_smith", "p_farmer", "p_smith"], -60, 18, 10, 5); folk(["p_farmer", "p_reaper", "p_friar"], -48, 44, 16, 6); folk(["p_guard"], -80, 5, 4, 2, 2); folk(["p_guard"], 4, -45, 4, 2, 2); folk(["p_guard"], 88, 11, 4, 2, 2);
    folk(["p_smith", "p_scribe", "p_horn", "p_guard", "p_lord"], -114, 12, 26, 9); folk(["p_queen", "p_king", "p_guard"], -72, -68, 12, 5); folk(["p_guard", "p_knight"], -46, -63, 12, 5); folk(["p_king", "p_lady", "p_monk"], 28, -73, 12, 5);
    folk(["p_lute", "p_fiddle"], -108, 58, 6, 3); folk(["p_reaper", "p_farmer"], -60, 72, 16, 5);
    folk(["sheep"], -30, 80, 14, 8, 1.25, 0.5); folk(["cow"], 40, 80, 14, 5, 1.6, 0.4); folk(["deer"], -20, -78, 22, 5, 2, 2.2); folk(["deer"], 122, 22, 16, 4, 2, 2.2);
    folk(["dog"], 10, 30, 14, 3, 1, 2.6); folk(["donkey"], -90, 66, 14, 3, 1.7, 0.8); folk(["boar", "wolf"], -132, 50, 14, 4, 1.3, 1.6);
    this.batchMeshes(this.live);
  }

  private glows(houses: House[]) {
    const pts: number[] = [], size: number[] = [], ph: number[] = [];
    const add = (x: number, y: number, z: number, s: number) => { pts.push(x, y, z); size.push(s); ph.push(pts.length); };
    for (const q of REGIONS) { add(q.x - q.size * 0.32, groundAt(q.x, q.z) + 1.3, q.z + 0.6, 2.8); add(q.x + q.size * 0.32, groundAt(q.x, q.z) + 1.3, q.z + 0.6, 2.8); }
    for (const q of PROJECTS) if (q.status !== "ruin") add(q.x + q.size * 0.2, groundAt(q.x, q.z) + 1, q.z + 0.5, 1.9);
    houses.forEach((q, i) => { if (i % 3 === 0) add(q.x + 0.4, groundAt(q.x, q.z) + 0.9, q.z + 0.3, 1.2); }); for (const q of this.marks) if (q.of === "gate" || q.of === "house" || q.of === "craft") add(q.x, groundAt(q.x, q.z) + 1.2, q.z + 0.5, 2.4);
    for (const [x, z] of [[-66, 18], [-45, 41], [-104, 57]]) add(x, groundAt(x, z) + 0.8, z + 0.3, 4);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1)); g.setAttribute("aPhase", new THREE.Float32BufferAttribute(ph, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: glowVert, fragmentShader: glowFrag, uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 4; this.scene.add(m);
  }

  private fallout() {
    const R = rng(5), n = 1400, a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = R();
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(a, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: fallVert, fragmentShader: fallFrag, uniforms: this.U, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 5; this.scene.add(m);
  }

  private buildRoute() {
    this.routeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(400 * 3), 3)); this.routeGeo.setDrawRange(0, 0);
    const p = new THREE.Points(this.routeGeo, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false,
      vertexShader: "uniform float uScale,uFlat; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_Position.z-=.01*gl_Position.w; gl_PointSize=max(4.,mix(.42,1.,uFlat)*uScale/-mv.z); }",
      fragmentShader: "precision highp float; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(.60,.15,.10,.9*smoothstep(.5,.4,d)); }" }));
    p.frustumCulled = false; p.renderOrder = 1; this.scene.add(p); return p;
  }

  // --- What the interface can ask for ------------------------------------------

  setArms(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) { const c = this.armsTex.image as HTMLCanvasElement, g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height); this.armsTex.needsUpdate = true; }

  private routeTo(x: number, z: number, place: Place | null) {
    let path: [number, number][] | null = null;
    // A building's own cell may be awkward, so try just in front of it first.
    for (const [dx, dz] of place && place.type !== "pin" ? [[0, 2.2], [2, 2], [-2, 2], [0, 4], [3, 0], [-3, 0]] : [[0, 0]]) { if (walkable(x + dx, z + dz)) path = findPath(this.rider.x, this.rider.z, x + dx, z + dz); if (path) break; }
    if (!path) { this.ev.blocked(); return false; }
    this.path = path; this.target = place; this.cam.follow = true; this.drawRoute(); this.ev.riding(place); return true;
  }
  rideTo(id: string) { const p = this.places.find((q) => q.id === id) ?? this.pinPlace(id); return p ? this.routeTo(p.x, p.z, p) : false; }
  /** Straight there. The interface covers the jump with an ink wash. */
  jump(id: string) {
    const p = this.places.find((q) => q.id === id) ?? this.pinPlace(id); if (!p) return;
    const spot = (p.type === "mark" && p.size < 5 ? [[0, 1.6], [0, 2.4], [1.6, 1.6], [-1.6, 1.6], [0, 0], [0, 3]] : [[0, 3], [0, 2], [3, 2], [-3, 2], [0, 4.5], [0, 0]]).find(([a, b]) => walkable(p.x + a, p.z + b)) ?? [0, 0];
    this.rider.x = this.cam.x = p.x + spot[0]; this.rider.z = this.cam.z = p.z + spot[1]; this.stop(); this.cam.follow = true; this.cam.zoomTo = Math.min(this.cam.zoomTo, 0.32); this.reveal(this.rider.x, this.rider.z, 22); this.checkNear();
  }
  stop() { this.path = []; this.target = null; this.routeGeo.setDrawRange(0, 0); this.ev.riding(null); }
  overview() { this.cam.zoomTo = 1; this.cam.follow = false; this.cam.yawTo = 0; if (this.W < this.H) this.lookAt = [this.rider.x * 0.35, 0]; }
  descend(z = 0.3) { this.cam.zoomTo = z; this.cam.follow = true; }
  zoomBy(d: number) { this.cam.zoomTo = clamp(this.cam.zoomTo + d); if (this.cam.zoomTo > 0.9) this.cam.yawTo = 0; }
  toggleMap() { if (this.cam.zoomTo > 0.75) this.descend(); else this.overview(); return this.cam.zoomTo > 0.75; }
  look(id: string) { const p = this.places.find((q) => q.id === id) ?? this.pinPlace(id); if (p) { this.cam.follow = false; this.lookAt = [p.x, p.z]; this.cam.zoomTo = Math.min(this.cam.zoomTo, 0.5); } }
  private lookAt: [number, number] | null = null;
  private pinPlace(id: string): Place | undefined { const p = this.pins.find((q) => q.id === id); return p && { id, name: "Your mark", type: "pin", x: p.x, z: p.z, size: 1 }; }
  trailData() { return this.trail; }
  explored() { const d = this.fogCtx.getImageData(0, 0, WORLD.w, WORLD.h).data; let land = 0, seen = 0; for (let j = 0; j < WORLD.h; j += 3) for (let i = 0; i < WORLD.w; i += 3) if (heightAt(i - WORLD.w / 2, j - WORLD.h / 2) > 0) { land++; if (d[(j * WORLD.w + i) * 4] > 110) seen++; } return seen / land; }
  revealAll() { for (let x = -150; x <= 150; x += 14) for (let z = -100; z <= 100; z += 14) this.reveal(x, z, 24, false); }
  celebrate() { this.flash = 14; }
  /** Shut the fog: the title screen shows the whole painted map, a rider has to earn it. */
  veil() { this.showTo = 0; }
  private showTo = 1;

  private reveal(x: number, z: number, r = 24, keep = true) {
    const g = this.fogCtx, px = x + WORLD.w / 2, py = z + WORLD.h / 2, gr = g.createRadialGradient(px, py, 0, px, py, r);
    gr.addColorStop(0, "#fff"); gr.addColorStop(0.55, "#e0e0e0"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); this.fogTex.needsUpdate = true;
    if (keep) { this.trail.push(Math.round(x), Math.round(z)); if (this.trail.length > 1600) this.trail.splice(0, 2); this.lastReveal = [x, z]; }
  }

  // --- Input -------------------------------------------------------------------

  private on<K extends keyof WindowEventMap>(t: Window | HTMLElement, k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) { t.addEventListener(k, f as EventListener, o); this.off.push(() => t.removeEventListener(k, f as EventListener, o)); }

  private input() {
    const c = this.canvas, d = this.drag;
    const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
    this.on(window, "keydown", (e) => { if (this.paused || typing() || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "q", "r"].includes(k)) { if (k.startsWith("arrow")) e.preventDefault(); this.keys.add(k); } if (k === "+" || k === "=") this.zoomBy(-0.1); if (k === "-") this.zoomBy(0.1); });
    this.on(window, "keyup", (e) => { this.keys.delete(e.key.toLowerCase()); });
    this.on(window, "blur", () => this.keys.clear());
    this.on(c, "contextmenu", (e) => e.preventDefault());
    this.on(c, "pointerdown", (e) => {
      if (this.paused) return; try { c.setPointerCapture(e.pointerId); } catch { /* synthetic pointers have no capture */ }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); d.button = e.button; d.moved = 0; d.x = e.clientX; d.y = e.clientY; d.vx = d.vy = 0; d.t = performance.now(); d.pinch = 0;
      clearTimeout(d.hold); if (e.pointerType === "touch") d.hold = window.setTimeout(() => { if (d.moved < 8 && this.pointers.size === 1) { const g = this.pickGround(d.x, d.y); if (g) this.ev.pin(g[0], g[1]); d.moved = 99; } }, 550);
    });
    this.on(c, "pointermove", (e) => {
      const p = this.pointers.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()], dist = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(a.y - b.y, a.x - b.x);
        if (d.pinch) { this.cam.zoomTo = clamp(this.cam.zoomTo - Math.log(dist / d.pinch) * 0.42); let da = ang - d.angle; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; if (this.cam.zoomTo < 0.8) this.cam.yawTo += da; }
        d.pinch = dist; d.angle = ang; d.moved = 99; return;
      }
      d.moved += Math.abs(dx) + Math.abs(dy); if (d.moved < 6) return;
      if (d.button === 2) { if (this.cam.zoomTo < 0.85) this.cam.yawTo -= dx * 0.006; return; }
      this.pan(dx, dy); d.vx = lerp(d.vx, dx, 0.5); d.vy = lerp(d.vy, dy, 0.5); c.style.cursor = "grabbing"; d.t = performance.now();
    });
    const up = (e: PointerEvent) => {
      if (!this.pointers.delete(e.pointerId)) return; clearTimeout(d.hold); c.style.cursor = "";
      if (e.type === "pointercancel") return;
      if (d.moved < 6) { d.vx = d.vy = 0; if (d.button === 2) { const g = this.pickGround(e.clientX, e.clientY); if (g) this.ev.pin(g[0], g[1]); } else this.click(e.clientX, e.clientY); }
      else if (performance.now() - d.t > 60 || d.button === 2) d.vx = d.vy = 0;
    };
    this.on(c, "pointerup", up); this.on(c, "pointercancel", up);
    this.on(c, "wheel", (e) => { e.preventDefault(); if (this.paused) return; const before = this.pickGround(e.clientX, e.clientY); this.zoomBy(clamp(e.deltaY * (e.deltaMode ? 20 : 1), -120, 120) * 0.0011); if (before && e.deltaY < 0 && !this.cam.follow) { this.cam.x = lerp(this.cam.x, before[0], 0.13); this.cam.z = lerp(this.cam.z, before[1], 0.13); } }, { passive: false });
  }

  private pan(dx: number, dy: number) {
    const k = this.dist() * 2 * Math.tan((19 * Math.PI) / 180) / this.H, cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw), fy = dy / Math.max(0.5, Math.sin(this.pitch()));
    this.cam.follow = false; this.lookAt = null; this.cam.x -= (dx * cy + fy * sy) * k; this.cam.z -= (-dx * sy + fy * cy) * k;
  }

  private pickGround(cx: number, cy: number): [number, number] | null {
    const r = this.canvas.getBoundingClientRect(); this.v.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    const o = this.camera.position; if (this.v.y > -0.02) return null;
    let y = 0, x = 0, z = 0; for (let i = 0; i < 6; i++) { const t = (y - o.y) / this.v.y; x = o.x + this.v.x * t; z = o.z + this.v.z * t; y = groundAt(x, z); }
    return Math.abs(x) < WORLD.w / 2 && Math.abs(z) < WORLD.h / 2 ? [x, z] : null;
  }

  private click(cx: number, cy: number) {
    const r = this.canvas.getBoundingClientRect(); let best: Place | null = null, bd = Infinity;
    for (const p of this.places) {
      if (p.type === "margin" && !this.isSeen(p.x, p.z)) continue;
      const a = this.screen(p.x, groundAt(p.x, p.z), p.z), up = this.U.uUp.value as THREE.Vector3, b = this.screen(p.x + up.x * p.size, groundAt(p.x, p.z) + up.y * p.size, p.z + up.z * p.size); if (!a || !b) continue;
      const h = Math.max(18, Math.abs(a[1] - b[1])), x = cx - r.left - a[0], y = a[1] - (cy - r.top);
      if (Math.abs(x) < h * 0.5 && y > -8 && y < h + 6) { const d = Math.abs(x) / h + Math.abs(y / h - 0.45) - (p.type === "margin" ? 1 : 0) + this.dist() * 0; if (d < bd) { bd = d; best = p; } }
    }
    if (best) { this.ev.pick(best); return; }
    const g = this.pickGround(cx, cy); if (g) this.routeTo(g[0], g[1], null);
  }

  isSeen(x: number, z: number) { return this.fogCtx.getImageData(clamp(Math.round(x + WORLD.w / 2), 0, WORLD.w - 1), clamp(Math.round(z + WORLD.h / 2), 0, WORLD.h - 1), 1, 1).data[0] > 120; }

  private screen(x: number, y: number, z: number): [number, number] | null { this.v.set(x, y, z).project(this.camera); if (this.v.z > 1) return null; return [(this.v.x * 0.5 + 0.5) * this.W, (-this.v.y * 0.5 + 0.5) * this.H]; }

  // --- Every frame ---------------------------------------------------------------

  private far() { const t = Math.tan((19 * Math.PI) / 180) * 2; return Math.max((WORLD.h * 0.98) / t, (WORLD.w * (this.W / this.H < 1 ? 0.62 : 0.98)) / (t * (this.W / this.H))); }
  private dist() { return 17 * Math.pow(this.far() / 17, this.cam.zoom); }
  private pitch() { return lerp(30, 86, smooth(0.12, 0.92, this.cam.zoom)) * (Math.PI / 180); }

  private resize() { const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1; this.W = w; this.H = h; this.r.setSize(w, h, false); this.camera.aspect = w / h; for (const l of this.labels.values()) delete l.dataset.w; this.camera.updateProjectionMatrix(); this.U.uScale.value = (h * this.ratio) / (2 * Math.tan((19 * Math.PI) / 180)); }

  private frame = (now: number) => {
    if (this.dead) return; this.raf = requestAnimationFrame(this.frame);
    const raw = (now - (this.last || now)) / 1000; this.last = now; const dt = Math.min(0.05, raw);
    if (raw > 0 && raw < 0.5) { this.fps = lerp(this.fps, 1 / raw, 0.05); this.slow = this.fps < 42 ? this.slow + raw : 0; if (this.slow > 2.5 && this.ratio > 0.8) { this.ratio = Math.max(0.75, this.ratio * 0.8); this.r.setPixelRatio(this.ratio); this.resize(); this.slow = 0; } }
    if (this.paused || !this.U.uA0.value || !this.U.uA1.value) return;
    this.t += dt; this.sky(dt); this.move(dt); this.look3d(dt); this.crowd(dt); this.r.render(this.scene, this.camera); this.placeLabels();
  };

  private sky(dt: number) {
    if (this.clock && !this.calm) this.hour = (this.hour + dt / 14) % 24;
    if ((this.hour | 0) !== this.lastHour) { this.lastHour = this.hour | 0; this.ev.hour(this.lastHour); }
    let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= this.hour) i++; const a = SKY[i], b = SKY[i + 1], t = clamp((this.hour - a[0]) / (b[0] - a[0]));
    const U = this.U, dull = 1 - 0.18 * (this.weather === "clear" ? 0 : 1) * Math.max(this.fall, this.haze), tint = U.uTint.value as THREE.Vector3;
    tint.set(lerp(a[1][0], b[1][0], t) * dull, lerp(a[1][1], b[1][1], t) * dull, lerp(a[1][2], b[1][2], t) * dull); U.uNight.value = lerp(a[2], b[2], t);
    const sun = ((this.hour - 6) / 12) * Math.PI, day = this.hour > 6 && this.hour < 18.5; (U.uSunDir.value as THREE.Vector3).set(day ? Math.cos(sun) * 1.1 : 0.4, 0, -0.45);
    const k = 1 - Math.exp(-dt * 0.8), w = this.weather; this.fall = lerp(this.fall, w === "rain" || w === "snow" ? 1 : 0, k); this.haze = lerp(this.haze, w === "fog" ? 1 : w === "clear" ? 0 : 0.35, k);
    this.snow = lerp(this.snow, w === "snow" ? 1 : 0, 1 - Math.exp(-dt * 0.22)); this.wet = lerp(this.wet, w === "rain" ? 1 : 0, 1 - Math.exp(-dt * 0.4)); this.windy = lerp(this.windy, w === "rain" ? 1.5 : w === "snow" ? 0.8 : 0.3, k);
    U.uFall.value = this.calm ? 0 : this.fall; if (w === "snow" || w === "rain") U.uSnowing.value = w === "snow" ? 1 : 0; U.uSnow.value = this.snow; U.uWet.value = this.wet; U.uWind.value = this.windy; U.uTime.value = this.t;
    (U.uHaze.value as THREE.Vector3).set(0.82 * tint.x, 0.76 * tint.y, 0.62 * tint.z);
  }

  private move(dt: number) {
    const r = this.rider, k = this.keys, yaw = this.cam.yaw; let ix = 0, iz = 0;
    if (k.has("a") || k.has("arrowleft")) ix--; if (k.has("d") || k.has("arrowright")) ix++; if (k.has("w") || k.has("arrowup")) iz--; if (k.has("s") || k.has("arrowdown")) iz++;
    if (k.has("q")) this.cam.yawTo += dt * 1.4; if (k.has("r")) this.cam.yawTo -= dt * 1.4;
    const road = 1; let wx = 0, wz = 0; const top = 15 * road;
    if (ix || iz) { if (this.path.length) this.stop(); const l = Math.hypot(ix, iz); ix /= l; iz /= l; wx = (ix * Math.cos(yaw) + iz * Math.sin(yaw)) * top; wz = (-ix * Math.sin(yaw) + iz * Math.cos(yaw)) * top; this.cam.follow = true; this.lookAt = null; if (this.cam.zoomTo > 0.75) this.cam.zoomTo = 0.34; }
    else if (this.path.length) {
      while (this.path.length > 1 && Math.hypot(this.path[0][0] - r.x, this.path[0][1] - r.z) < 1.1) this.path.shift();
      const [px, pz] = this.path[0], dx = px - r.x, dz = pz - r.z, d = Math.hypot(dx, dz), sp = top * (this.path.length < 4 ? 0.65 : 1.12);
      if (this.path.length === 1 && d < 0.5) { const t = this.target; this.stop(); if (t) this.ev.arrive(t); } else { wx = (dx / d) * sp; wz = (dz / d) * sp; }
      if (((this.t * 6) | 0) !== (((this.t - dt) * 6) | 0)) this.drawRoute();
    }
    const a = 1 - Math.exp(-dt * 7); r.vx = lerp(r.vx, wx, a); r.vz = lerp(r.vz, wz, a);
    const nx = r.x + r.vx * dt, nz = r.z + r.vz * dt, free = this.path.length > 0;
    if (free || walkable(nx, nz)) { r.x = nx; r.z = nz; } else if (walkable(nx, r.z)) { r.x = nx; r.vz = 0; } else if (walkable(r.x, nz)) { r.z = nz; r.vx = 0; } else r.vx = r.vz = 0;
    const sp = Math.hypot(r.vx, r.vz); r.moving = sp > 1; const side = r.vx * Math.cos(yaw) - r.vz * Math.sin(yaw); if (Math.abs(side) > 1.2) r.flip = side > 0 ? 1 : -1;
    r.hop += dt * sp * 0.75; r.lean = lerp(r.lean, r.moving ? Math.sin(r.hop) * 0.09 : 0, 1 - Math.exp(-dt * 14));
    if (r.moving && this.t > this.stepAt) { this.stepAt = this.t + 2.1 / Math.max(5, sp); this.ev.step(); }
    if (Math.hypot(r.x - this.lastReveal[0], r.z - this.lastReveal[1]) > 5) this.reveal(r.x, r.z);
    this.checkNear();
  }

  private checkNear() {
    const r = this.rider; let best: Place | null = null, bd = Infinity;
    for (const p of this.places) {
      const d = Math.hypot(p.x - r.x, p.z - r.z), reach = p.type === "region" ? p.size * 0.62 + 1.5 : p.type === "margin" ? 4 : p.type === "mark" ? Math.max(3.6, p.size * 0.5) : Math.max(4, p.size * 0.52);
      if (d < reach && d / reach < bd) { bd = d / reach; best = p; }
      if (p.type !== "margin" && d < reach + 5 && !this.seen.has(p.id)) { this.seen.add(p.id); this.ev.discover(p.id); }
    }
    if (best?.id !== this.near?.id) { this.near = best; this.ev.near(best); }
  }

  private drawRoute() {
    const a = this.routeGeo.getAttribute("position") as THREE.BufferAttribute; let n = 0;
    for (let i = this.path.length - 1; i >= 0 && n < 400; i -= 2) { const [x, z] = this.path[i]; a.setXYZ(n++, x, groundAt(x, z) + 0.15, z); }
    a.needsUpdate = true; this.routeGeo.setDrawRange(0, n);
  }

  private look3d(dt: number) {
    const c = this.cam, U = this.U, k = 1 - Math.exp(-dt * 4.5); c.zoom = lerp(c.zoom, c.zoomTo, 1 - Math.exp(-dt * 3.2)); c.yaw = lerp(c.yaw, c.yawTo, k);
    const d = this.drag; if (!this.pointers.size && Math.hypot(d.vx, d.vy) > 0.3) { this.pan(d.vx, d.vy); const f = Math.exp(-dt * 5); d.vx *= f; d.vy *= f; }
    if (c.follow) { c.x = lerp(c.x, this.rider.x + this.rider.vx * 0.22, k); c.z = lerp(c.z, this.rider.z + this.rider.vz * 0.22, k); } else if (this.lookAt) { c.x = lerp(c.x, this.lookAt[0], k); c.z = lerp(c.z, this.lookAt[1], k); }
    const dist = this.dist(), pitch = this.pitch(), t = Math.tan((19 * Math.PI) / 180), hw = Math.max(0, WORLD.w / 2 - dist * t * this.camera.aspect * 0.96), hh = Math.max(0, WORLD.h / 2 - dist * t * 0.96), fl = smooth(0.3, 0.9, c.zoom);
    const x = lerp(c.x, clamp(c.x, -hw, hw), fl), z0 = lerp(c.z, clamp(c.z, -hh, hh), fl); this.raise = lerp(this.raise, this.titled && this.W < this.H ? dist * t * 0.42 : 0, this.t < 0.5 ? 1 : k); const z = z0 + this.raise; if (!c.follow) { c.x = clamp(x, -WORLD.w / 2, WORLD.w / 2); c.z = clamp(z0, -WORLD.h / 2, WORLD.h / 2); }
    const gy = lerp(groundAt(x, z), 0, fl) + 1.2 * (1 - fl);
    this.camera.position.set(x + Math.sin(c.yaw) * Math.cos(pitch) * dist, gy + Math.sin(pitch) * dist, z + Math.cos(c.yaw) * Math.cos(pitch) * dist);
    // Never dive into a hillside.
    this.camera.position.y = Math.max(this.camera.position.y, groundAt(this.camera.position.x, this.camera.position.z) + 2.5);
    this.camera.near = Math.max(0.5, dist * 0.06); this.camera.far = dist * 3 + 160; this.camera.updateProjectionMatrix(); this.camera.lookAt(x, gy, z); this.camera.updateMatrixWorld();
    const flat = smooth(0.35, 0.85, c.zoom), e = this.camera.matrixWorld.elements; U.uFlat.value = flat;
    (U.uRight.value as THREE.Vector3).set(e[0], e[1], e[2]); const up = U.uUp.value as THREE.Vector3; up.set(lerp(0, e[4], 0.18 + 0.82 * flat), lerp(1, e[5], 0.18 + 0.82 * flat), lerp(0, e[6], 0.18 + 0.82 * flat)).normalize();
    U.uHazeFar.value = lerp(dist * 4.2, dist * 1.5, this.haze); (U.uCentre.value as THREE.Vector3).set(x, gy, z); U.uBox.value = clamp(dist * 1.6, 34, 130);
    U.uShow.value = lerp(U.uShow.value, this.showTo, 1 - Math.exp(-dt * 1.3)); if (this.showTo && !c.follow && !this.calm) c.yawTo = 0;
    const l0 = (U.uLights.value as THREE.Vector4[])[0]; l0.set(this.rider.x, groundAt(this.rider.x, this.rider.z) + 1.5, this.rider.z, 0.85);
    // Keep the rider in sight behind roofs and walls.
    const s = this.screen(this.rider.x, groundAt(this.rider.x, this.rider.z) + 1.4, this.rider.z), peep = U.uPeep.value as THREE.Vector4; if (s && flat < 0.4) peep.set(s[0] * this.ratio, (this.H - s[1]) * this.ratio, this.v.set(this.rider.x, l0.y, this.rider.z).distanceTo(this.camera.position), 62 * this.ratio); else peep.z = -99;
    const cur = U.uCursor.value as THREE.Vector3; if (this.path.length) { const p = this.path[this.path.length - 1]; cur.set(p[0], p[1], 1); } else cur.z = 0;
  }

  private crowd(dt: number) {
    const b = this.live, T = this.t, yaw = this.cam.yaw, cy = Math.cos(yaw), sy = Math.sin(yaw), z = this.cam.zoom, big = 1 + smooth(0.45, 1, z) * 2.1; b.reset();
    const r = this.rider, ry = Math.max(groundAt(r.x, r.z), 0.25);
    b.add({ art: "rider", x: r.x, y: ry + Math.abs(Math.sin(r.hop)) * (r.moving ? 0.28 : 0) * big, z: r.z, h: 2.9 * big, flip: r.flip, lean: r.lean, kind: FLAG });
    b.add({ art: "rider", page: 2, x: r.x - r.flip * 0.75 * big * cy, y: ry + 2.35 * big + Math.sin(T * 3) * 0.05, z: r.z + r.flip * 0.75 * big * sy + 0.02, h: 1.35 * big, lean: Math.sin(T * 2.4) * 0.08 + r.lean, kind: FLAG });
    if (z < 0.8) for (const w of this.walkers) {
      if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) { for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, d = Math.random() * w.r * 0.5; w.tx = w.hx + Math.cos(a) * d; w.tz = w.hz + Math.sin(a) * d; if (walkable(w.tx, w.tz)) break; } } }
      else { const dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz); if (d < 0.3) w.wait = 1 + Math.random() * 5; else { const sx = (dx / d) * w.speed * dt, sz = (dz / d) * w.speed * dt; if (!walkable(w.x + sx, w.z + sz)) { w.wait = 0.6; w.x = lerp(w.x, w.hx, 0.02); w.z = lerp(w.z, w.hz, 0.02); } else { w.x += sx; w.z += sz; } w.hop += dt * (5 + w.speed * 3); const side = dx * cy - dz * sy; if (Math.abs(side) > 0.15) w.flip = side > 0 ? 1 : -1; } }
      const go = w.wait <= 0; b.add({ art: w.art, x: w.x, y: groundAt(w.x, w.z) + (go ? Math.abs(Math.sin(w.hop)) * 0.09 : 0), z: w.z, h: w.h, flip: w.flip * art[w.art].face, lean: go ? Math.sin(w.hop) * 0.07 : 0 });
    }
    // Ships keep to deep water around the realm.
    ["ship1", "ship2", "ship3", "ship4"].forEach((s, i) => { const a = T * (0.012 + i * 0.002) * (i % 2 ? -1 : 1) + i * 1.7, c3 = Math.cos(a), s3 = Math.sin(a), rad = 1 / Math.pow(Math.pow(Math.abs(c3), 4) + Math.pow(Math.abs(s3), 4), 0.25), x = c3 * rad * 153, zz = s3 * rad * 104, dir = (i % 2 ? 1 : -1) * s3 * cy; b.add({ art: s, x, y: 0.02 + Math.sin(T * 1.3 + i) * 0.08, z: zz, h: 5.2, flip: (dir >= 0 ? 1 : -1) * art[s].face, lean: Math.sin(T * 1.1 + i * 2) * 0.05, kind: FLAG }); });
    // Things that surface.
    [["mermaid", -154, 34, 3.6], ["dragon2", 152, 40, 5], ["mermaid", 100, 98, 3.4]].forEach(([a, x, zz, h], i) => { const up = smooth(0.1, 0.5, Math.sin(T * 0.22 + i * 2.1)); if (up > 0.01) b.add({ art: a as string, x: x as number, y: 0.02, z: zz as number, h: h as number, sy: up, kind: FLAG, lean: Math.sin(T + i) * 0.04 }); });
    // Birds, and the dragon over the mountains.
    for (let i = 0; i < 12; i++) { const g = (i / 4) | 0, cx = [0, -56, 116][g], cz = [6, -26, 44][g], a = T * (0.24 + g * 0.05) + (i % 4) * 0.42, x = cx + Math.cos(a) * (15 + g * 4 + (i % 4)), zz = cz + Math.sin(a) * (10 + (i % 3) * 2); b.add({ art: "flyer", x, y: 8.5 + (i % 4) * 0.7, z: zz, h: 1.3 * (1 + (big - 1) * 0.5), sy: 0.72 + 0.28 * Math.sin(T * 9 + i * 2), flip: Math.sin(a) > 0 ? -art.flyer.face : art.flyer.face, kind: AIR }); }
    { const n = this.flash > 0 ? 5 : 1; this.flash = Math.max(0, this.flash - dt); for (let i = 0; i < n; i++) { const a = T * 0.3 + i * 1.25, cx = i || this.flash > 0 ? r.x : 110, cz = i || this.flash > 0 ? r.z : -72; b.add({ art: i % 2 ? "griffin" : "dragon", x: cx + Math.cos(a) * (n > 1 ? 11 : 20), y: 15 + Math.sin(T * 0.9 + i) * 1.4, z: cz + Math.sin(a) * (n > 1 ? 7 : 12), h: 5.5, flip: (Math.sin(a) > 0 ? -1 : 1) * art.dragon.face, lean: Math.sin(T * 1.4 + i) * 0.1, kind: AIR }); } }
    const cs = smooth(0.42, 0.7, z); if (cs > 0.01) for (let i = 0; i < 9; i++) { const x = ((i * 57 + T * (this.calm ? 0 : 0.9 + (i % 3) * 0.3)) % 380) - 190, zz = -96 + ((i * 53) % 192); b.add({ art: "cloud", x, y: 12, z: zz, h: (8 + (i % 3) * 3) * cs, kind: AIR }); }
    for (const m of MARGINALIA) { const found = this.foundMargins.has(m.id); b.add({ art: m.art, x: m.x, y: groundAt(m.x, m.z) + (found ? 0 : Math.abs(Math.sin(T * 2.2 + m.x)) * 0.12), z: m.z, h: 2.1, lean: Math.sin(T * 1.6 + m.x) * 0.06 }); }
    for (const m of this.marks) if (m.of === "contact") b.add({ art: "bird", x: m.x, y: groundAt(m.x, m.z) + 0.2 + Math.max(0, Math.sin(T * 2.6 + m.i * 2)) * 0.3, z: m.z, h: m.size, flip: m.i % 2 ? 1 : -1, lean: Math.sin(T * 2 + m.i) * 0.05 });
    for (const id of this.beacons) { const p = this.places.find((q) => q.id === id); if (p) b.add({ art: "sun", x: p.x, y: groundAt(p.x, p.z) + p.size + 1.2 + Math.sin(T * 2 + p.x) * 0.4, z: p.z, h: 3.4 * big * (1 + Math.sin(T * 4) * 0.06), lean: T * 0.6, kind: AIR }); }
    for (const p of this.pins) b.add({ art: "p_horn", page: 2, x: p.x, y: groundAt(p.x, p.z) + 0.3, z: p.z, h: 2 * big, kind: FLAG, lean: Math.sin(T * 2) * 0.05 });
    b.flush();
  }

  private boxes: number[][] = [];
  private placeLabels() {
    const z = this.cam.zoom, up = this.U.uUp.value as THREE.Vector3, far = this.dist(), boxes = this.boxes; boxes.length = 0;
    if (this.W > 760) { boxes.push([this.W / 2, 34, Math.min(280, this.W * 0.23)], [this.W / 2, 62, Math.min(280, this.W * 0.23)]); for (let y = 24; y < 350; y += 24) boxes.push([this.W - 70, y, 62]); boxes.push([110, 34, 110], [110, 62, 110]); }
    const show = (id: string, p: { x: number; z: number; size: number }, on: boolean, nudge = false) => {
      const el = this.labels.get(id); if (!el) return; let vis = on; let s: [number, number] | null = null;
      if (vis) { const lift = p.size * 1.02; s = this.screen(p.x + up.x * lift, groundAt(p.x, p.z) + up.y * lift, p.z + up.z * lift); if (!s || s[0] < -60 || s[1] < -10 || s[0] > this.W + 60 || s[1] > this.H + 50) vis = false; }
      if (vis && s) {
        const w = (Number(el.dataset.w) || Number((el.dataset.w = String(el.offsetWidth || 90)))) / 2 + 3, h = nudge && this.W > 760 ? 30 : 24;
        if (nudge && s[0] > 0 && s[0] < this.W) { const legend = z > 0.75 && this.W > 760 && this.H > 500 && s[1] > this.H - 400 ? 226 : 0; s[0] = clamp(s[0], legend + w + 2, this.W - w - 2); }
        const at = s, hit = (dy: number) => boxes.some((b) => Math.abs(b[0] - at[0]) < b[2] + w + 6 && Math.abs(b[1] - at[1] - dy) < h);
        // The name of a quarter steps aside rather than vanish.
        const dy = (nudge ? [0, 31, -31, 62, -62, 93, -93] : [0]).find((q) => !hit(q)); if (dy === undefined) vis = false; else s[1] += dy;
        if (vis) { boxes.push([s[0], s[1], w]); el.style.transform = `translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`; }
      }
      const st = vis ? "1" : "0"; if (el.dataset.on !== st) { el.dataset.on = st; el.tabIndex = vis ? 0 : -1; }
    };
    for (const p of this.pins) show(p.id, { ...p, size: 3 }, true);
    for (const p of this.places) if (p.type === "region") show(p.id, p, true, far > 60);
    // Fewer names the higher you go, and fewer still on a small screen.
    const reach = this.W < 760 ? 80 : 130, lit = (id: string) => this.beacons.includes(id);
    for (const p of this.places) if (p.type === "project") show(p.id, p, lit(p.id) || (far < reach && (far > 60 ? true : Math.hypot(p.x - this.cam.x, p.z - this.cam.z) < far * 0.95)));
    for (const p of this.places) if (p.type === "mark") show(p.id, p, (far < reach * 0.4 && Math.hypot(p.x - this.cam.x, p.z - this.cam.z) < far * 0.8) || (p.size > 7 && far < reach * 0.7));
  }

  setLabel(id: string, el: HTMLElement | null) { if (el) this.labels.set(id, el); else this.labels.delete(id); }

  destroy() { this.dead = true; cancelAnimationFrame(this.raf); clearTimeout(this.drag.hold); this.off.forEach((f) => f()); this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); }); for (const u of Object.values(this.U)) if (u.value instanceof THREE.Texture) u.value.dispose(); this.r.state.reset(); this.r.dispose(); }
}
