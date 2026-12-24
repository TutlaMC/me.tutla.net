import * as THREE from "three";
import ART from "@/data/art.json";
import { picUrl } from "@/data/pic";
import type { Accolade } from "@/data/realm";

/** Colours of the hanging banners: four dark cloths, then the two metals. */
const DYES = ["#a32b23", "#23408c", "#2c6a48", "#5b3577", "#e2b84a", "#efe9da"];

const art = ART as unknown as Record<string, { w: number; h: number }>;
/** The great hall: a colonnade with relics on plinths. Move along it, then lift one and turn it. */
export class Hall {
  at = 0; held: number | null = null; near = 0; private to = 0; private spin = 0; private spinV = 0.5; private tilt = 0; private lift = 0;
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private c = new THREE.PerspectiveCamera(52, 1, 0.1, 90); private relics: THREE.Group[] = []; private raf = 0; private last = 0; private t = 0; private flames: THREE.Mesh[] = []; private motes: THREE.Points; private banners: THREE.Mesh[] = []; private off: (() => void)[] = []; private keys = new Set<string>(); private lamp = new THREE.PointLight(0xffd9a0, 26, 13, 1.6); private look = new THREE.Vector3();
  static GAP = 6.4;
  constructor(private canvas: HTMLCanvasElement, private items: Accolade[], private ev: { near: (i: number) => void; pick: (i: number) => void }) {
    const s = this.s; this.r = new THREE.WebGLRenderer({ canvas, antialias: true }); this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.15;
    s.background = new THREE.Color(0x0e0906); s.fog = new THREE.Fog(0x0e0906, 14, 46); s.add(new THREE.HemisphereLight(0xffe2b0, 0x2a180c, 0.75)); this.lamp.position.set(0, 4, 3); s.add(this.lamp);
    const len = items.length * Hall.GAP + 16, mid = (-(items.length - 1) * Hall.GAP) / 2;
    const stone = new THREE.MeshStandardMaterial({ map: this.stone("#b7a381", "#8f7a59"), roughness: 0.95 }), floor = new THREE.MeshStandardMaterial({ map: this.tiles(), roughness: 0.55 }), dark = new THREE.MeshStandardMaterial({ color: 0x4a3018, roughness: 0.8 });
    stone.map!.repeat.set(10, 3); floor.map!.repeat.set(5, len / 2.4);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(12, len), floor); f.rotation.x = -Math.PI / 2; f.position.z = mid; f.receiveShadow = true; s.add(f);
    for (const x of [-6, 6]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(len, 9), stone); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; w.position.set(x, 4.5, mid); s.add(w); }
    const end = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), stone); end.position.set(0, 4.5, mid - len / 2); s.add(end);
    const rose = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), new THREE.MeshBasicMaterial({ map: this.glass(true), toneMapped: false })); rose.position.set(0, 5.2, mid - len / 2 + 0.05); s.add(rose);
    for (let i = 0; i <= items.length; i++) for (const x of [-4.3, 4.3]) {
      const z = -i * Hall.GAP + Hall.GAP / 2, col = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 5.6, 14), stone); col.position.set(x, 2.8, z); col.castShadow = true; s.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 1.1), stone); cap.position.set(x, 5.7, z); s.add(cap);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(Hall.GAP / 2, 0.2, 8, 24, Math.PI), stone); arch.rotation.y = Math.PI / 2; arch.position.set(x, 5.8, z - Hall.GAP / 2); if (i < items.length) s.add(arch);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 12), dark); beam.rotation.y = Math.PI / 2; beam.position.set(0, 8.7, z); if (x > 0) s.add(beam);
    }
    items.forEach((a, i) => {
      const z = -i * Hall.GAP, side = i % 2 ? 1 : -1;
      for (const x of [-5.95, 5.95]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.6), new THREE.MeshBasicMaterial({ map: this.glass(false, i + (x > 0 ? 9 : 0)), transparent: true, toneMapped: false })); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; w.position.set(x, 4.3, z); s.add(w); }
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 1.25, 8), stone); pl.position.set(side * 1.75, 0.62, z); pl.castShadow = pl.receiveShadow = true; s.add(pl);
      const g = this.relic(a.art); g.position.set(side * 1.75, 2.15, z); g.userData = { i, home: g.position.clone() }; s.add(g); this.relics.push(g);
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.9, 8, 14), new THREE.MeshStandardMaterial({ map: this.cloth(i), side: THREE.DoubleSide, roughness: 1, transparent: true, alphaTest: 0.5 })); ban.position.set(-side * 2.9, 5.6, z); s.add(ban); this.banners.push(ban);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffc061, toneMapped: false })); fl.position.set(-side * 3.7, 2.6, z); s.add(fl); this.flames.push(fl);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.8, 6), dark); br.position.set(-side * 3.7, 2.15, z); s.add(br); if (i % 2 === 0) { const l = new THREE.PointLight(0xff9a45, 14, 9, 1.8); l.position.copy(fl.position); s.add(l); }
    });
    const mp = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) { mp[i * 3] = (Math.random() - 0.5) * 10; mp[i * 3 + 1] = Math.random() * 7; mp[i * 3 + 2] = 6 - Math.random() * len; }
    const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.BufferAttribute(mp, 3)); this.motes = new THREE.Points(mg, new THREE.PointsMaterial({ color: 0xffdf9e, size: 0.035, transparent: true, opacity: 0.6, depthWrite: false })); s.add(this.motes);
    this.input(); const ro = new ResizeObserver(() => this.size()); ro.observe(canvas); this.off.push(() => ro.disconnect()); this.size(); this.raf = requestAnimationFrame(this.frame);
  }
  private tex(w: number, h: number, d: (g: CanvasRenderingContext2D) => void) { const c = document.createElement("canvas"); c.width = w; c.height = h; d(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
  private stone(a: string, b: string) { return this.tex(256, 256, (g) => { g.fillStyle = b; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let q = -1; q < 3; q++) { g.fillStyle = a; g.globalAlpha = 0.6 + Math.random() * 0.4; g.fillRect(q * 128 + (r % 2) * 64 + 2, r * 64 + 2, 124, 60); } g.globalAlpha = 0.06; for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? "#000" : "#fff"; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 2); } }); }
  private tiles() { return this.tex(128, 128, (g) => { for (let i = 0; i < 4; i++) { const x = (i % 2) * 64, y = (i >> 1) * 64; g.fillStyle = (i === 0 || i === 3) ? "#7a2d22" : "#c7ab78"; g.fillRect(x, y, 64, 64); g.strokeStyle = "#2a1c10"; g.lineWidth = 3; g.strokeRect(x, y, 64, 64); g.beginPath(); g.arc(x + 32, y + 32, 14, 0, 7); g.strokeStyle = (i === 0 || i === 3) ? "#c7ab78" : "#7a2d22"; g.stroke(); } }); }
  private glass(round: boolean, seed = 3) { const cols = ["#2a55c9", "#c32f25", "#e7b437", "#2f8a55", "#7b3fa3", "#f3e6c0"]; return this.tex(256, round ? 256 : 512, (g) => { const w = 256, h = round ? 256 : 512; g.lineWidth = 5; g.strokeStyle = "#0b0705"; let k = seed;
    if (round) { for (let ring = 4; ring > 0; ring--) for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, ring * 32, (i / 12) * 6.2832 + ring * 0.26, ((i + 1) / 12) * 6.2832 + ring * 0.26); g.closePath(); g.fillStyle = cols[(i * ring + ring) % 5]; g.fill(); g.stroke(); } g.beginPath(); g.arc(128, 128, 17, 0, 7); g.fillStyle = "#f3e6c0"; g.fill(); g.stroke(); return; }
    g.beginPath(); g.moveTo(6, h); g.lineTo(6, 150); g.quadraticCurveTo(10, 50, w / 2, 6); g.quadraticCurveTo(w - 10, 50, w - 6, 150); g.lineTo(w - 6, h); g.closePath(); g.save(); g.clip(); for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { k = (k * 7 + 5) % 31; g.fillStyle = cols[k % 5]; g.beginPath(); g.moveTo(x + 32, y); g.lineTo(x + 64, y + 32); g.lineTo(x + 32, y + 64); g.lineTo(x, y + 32); g.fill(); g.stroke(); g.fillStyle = cols[(k + 2) % 6]; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y); g.lineTo(x, y + 32); g.fill(); g.beginPath(); g.moveTo(x + 64, y + 64); g.lineTo(x + 32, y + 64); g.lineTo(x + 64, y + 32); g.fill(); g.globalAlpha = 1; } g.restore(); g.lineWidth = 10; g.stroke(); }); }
  private cloth(i: number) { const a = DYES[i % 4], b = DYES[4 + (i % 2)]; return this.tex(128, 256, (g) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 0); g.lineTo(128, 210); g.lineTo(64, 256); g.lineTo(0, 210); g.closePath(); g.clip(); g.fillStyle = a; g.fillRect(0, 0, 128, 256); g.fillStyle = b; if (i % 3 === 0) g.fillRect(48, 0, 32, 256); else if (i % 3 === 1) { g.beginPath(); g.moveTo(0, 150); g.lineTo(64, 80); g.lineTo(128, 150); g.lineTo(128, 190); g.lineTo(64, 120); g.lineTo(0, 190); g.fill(); } else for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(36 + (k % 2) * 56, 50 + (k >> 1) * 56, 15, 0, 7); g.fill(); } }); }
  /** A flat cutout given body by stacking it: cheap, and it reads as carved. */
  private relic(name: string) {
    const g = new THREE.Group(), a = art[name], k = 1.5 / Math.max(a.w, a.h), geo = new THREE.PlaneGeometry(a.w * k, a.h * k), t = new THREE.TextureLoader().load(picUrl(name)); t.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.1 }), edge = new THREE.MeshStandardMaterial({ map: t, color: 0x8a6a3a, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 });
    for (let i = 0; i < 13; i++) { const m = new THREE.Mesh(geo, i === 0 || i === 12 ? face : edge); m.position.z = (i - 6) * 0.013; m.castShadow = i === 6; g.add(m); } return g;
  }
  private input() {
    const c = this.canvas; let d: { x: number; y: number; m: number } | null = null;
    const on = (t: EventTarget, k: string, f: (e: never) => void, o?: AddEventListenerOptions) => { t.addEventListener(k, f as EventListener, o); this.off.push(() => t.removeEventListener(k, f as EventListener, o)); };
    on(c, "pointerdown", (e: PointerEvent) => { d = { x: e.clientX, y: e.clientY, m: 0 }; try { c.setPointerCapture(e.pointerId); } catch { /* synthetic */ } });
    on(c, "pointermove", (e: PointerEvent) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.m += Math.abs(dx) + Math.abs(dy); if (this.held !== null) { this.spin += dx * 0.012; this.spinV = dx * 0.5; this.tilt = Math.max(-0.7, Math.min(0.7, this.tilt + dy * 0.008)); } else this.walk((dx + dy) * 0.02); });
    on(c, "pointerup", (e: PointerEvent) => { if (d && d.m < 7) { if (this.held !== null) this.drop(); else { const r = c.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.c); const h = ray.intersectObjects(this.relics, true)[0]; if (h) this.ev.pick(h.object.parent!.userData.i); } } d = null; });
    on(c, "pointercancel", () => { d = null; });
    on(c, "wheel", (e: WheelEvent) => { e.preventDefault(); if (this.held === null) this.walk(e.deltaY * 0.008); }, { passive: false });
    on(window, "keydown", (e: KeyboardEvent) => this.keys.add(e.key.toLowerCase())); on(window, "keyup", (e: KeyboardEvent) => this.keys.delete(e.key.toLowerCase()));
  }
  walk(d: number) { this.to = Math.max(-0.5, Math.min((this.items.length - 1) * Hall.GAP + 1, this.to + d)); }
  goto(i: number) { this.to = i * Hall.GAP; }
  hold(i: number) { this.held = i; this.goto(i); this.spin = 0; this.spinV = 1.1; this.tilt = 0; }
  drop() { this.held = null; this.ev.pick(-1); }
  private size() { const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1; this.r.setSize(w, h, false); this.c.aspect = w / h; this.c.fov = w < h * 1.1 ? 66 : 52; this.c.updateProjectionMatrix(); }
  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame); const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now; this.t += dt; const T = this.t, k = this.keys;
    if (this.held === null) { if (k.has("w") || k.has("arrowup")) this.walk(dt * 7); if (k.has("s") || k.has("arrowdown")) this.walk(-dt * 7); }
    const e = 1 - Math.exp(-dt * 4); this.at += (this.to - this.at) * e; this.lift += ((this.held !== null ? 1 : 0) - this.lift) * e; const n = Math.max(0, Math.min(this.items.length - 1, Math.round(this.at / Hall.GAP))); if (n !== this.near) { this.near = n; this.ev.near(n); }
    const z = 5.2 - this.at, side = n % 2 ? 1 : -1, sway = Math.sin(this.at * 2.2) * 0.045; this.c.position.set(-side * 0.35, 2.35 + sway, z); this.look.lerp(new THREE.Vector3(side * 0.75, 2.2, z - 6), 1 - Math.exp(-dt * 3)); this.look.z = z - 6; this.c.lookAt(this.look); this.lamp.position.set(0, 4.2, z - 3);
    this.spinV *= Math.exp(-dt * 1.2); this.spin += this.spinV * dt;
    this.relics.forEach((g, i) => { const h = g.userData.home as THREE.Vector3; if (i === this.held) { g.position.lerp(new THREE.Vector3(this.c.position.x - (this.c.aspect > 1.1 ? 0.75 : 0), 2.4, z - 2.9), e); g.rotation.set(this.tilt, this.spin + 0.25 * Math.sin(T * 0.7), 0); } else { g.position.lerp(new THREE.Vector3(h.x, h.y + Math.sin(T * 1.3 + i) * 0.05, h.z), e); g.rotation.set(0, Math.sin(T * 0.6 + i) * 0.55, 0); } });
    this.flames.forEach((f, i) => f.scale.set(1, 1.5 + Math.sin(T * 13 + i * 3) * 0.3, 1));
    this.banners.forEach((b, i) => { const p = b.geometry.getAttribute("position"); for (let q = 0; q < p.count; q++) { const y = p.getY(q); p.setZ(q, Math.sin(T * 1.4 + y * 1.8 + i + p.getX(q)) * 0.09 * (1.45 - y) * 0.5); } p.needsUpdate = true; });
    this.motes.position.y = (Math.sin(T * 0.2) + 1) * 0.2; this.motes.rotation.y = Math.sin(T * 0.05) * 0.02; this.r.render(this.s, this.c);
  };
  destroy() { cancelAnimationFrame(this.raf); this.off.forEach((f) => f()); this.s.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const x = m.material as THREE.MeshStandardMaterial | undefined; x?.map?.dispose(); x?.dispose?.(); }); this.r.dispose(); }
}
