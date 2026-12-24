"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { picUrl } from "@/data/pic";
import { MARKS, markOf, milestones } from "@/data/landmarks";
import { MARGINALIA, PROJECTS, QUESTS, REGIONS, type RegionId, type Stats } from "@/data/realm";
import type { Engine, Place, Weather } from "@/game/engine";
import { sound } from "@/game/audio";
import { collect, earn, finish, getSave, toast, update, useSave, useToasts } from "@/game/save";
import { Cut, Dialog, ProjectBody } from "./bits";
import { MarkBody } from "./Mark";
import { Shield, drawBanner } from "./arms";
import type { Tab } from "./Menu";

const wait = () => <p className="quiet" role="status">Unlocking the door…</p>;
const Menu = dynamic(() => import("./Menu"), { loading: wait });
const TOYS = {
  guild: dynamic(() => import("./toys/Guild"), { loading: wait }), square: dynamic(() => import("./toys/Square"), { loading: wait }), tusan: dynamic(() => import("./toys/Scriptorium"), { loading: wait }),
  discord: dynamic(() => import("./toys/Relay"), { loading: wait }), modrinth: dynamic(() => import("./toys/Joust"), { loading: wait }), games: dynamic(() => import("./toys/Case"), { loading: wait }),
  workshops: dynamic(() => import("./toys/Workshops"), { loading: wait }), oldtown: dynamic(() => import("./toys/OldTown"), { loading: wait }), keep: dynamic(() => import("./toys/Keep"), { loading: wait }),
  hall: dynamic(() => import("./toys/Hall"), { loading: wait }), tavern: dynamic(() => import("./toys/Tavern"), { loading: wait }), ravens: dynamic(() => import("./toys/Ravens"), { loading: wait }),
} satisfies Record<RegionId, unknown>;
export interface ToyProps { stats: Stats; view?: string; onProject: (id: string) => void; onTravel: (id: string) => void; onLight: (ids: string[]) => void }

type Open = { t: "region"; id: RegionId; view?: string } | { t: "mark"; id: string } | { t: "project"; id: string } | { t: "margin"; id: string } | { t: "menu"; tab: Tab } | { t: "ending" } | null;
const ENCOUNTERS = [
  ["A pedlar shares the road", "They sell you a joke about regular expressions. Now you have two problems, and four groschen.", 4],
  ["Toll bridge", "A guard asks for three groschen and a strong password. You had only the groschen.", -3],
  ["Lost purse", "Somebody dropped seven groschen in the ditch. Nobody is looking.", 7],
  ["A hermit by the road", "\"It works on my mountain,\" the hermit says, and goes back inside.", 0],
  ["Bandits", "They were waiting for someone richer. You split the cheese.", 2],
] as const;

export default function Realm({ stats }: { stats: Stats }) {
  const marks = useMemo(() => [...MARKS, ...milestones(stats.story)], [stats.story]);
  const canvas = useRef<HTMLCanvasElement>(null), eng = useRef<Engine | null>(null), strip = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false), [broken, setBroken] = useState(false), [begun, setBegun] = useState(false);
  const [open, setOpen] = useState<Open>(null), [near, setNear] = useState<Place | null>(null), [riding, setRiding] = useState<Place | null>(null);
  const [banner, setBanner] = useState<{ k: number; name: string; kind: string } | null>(null), [ink, setInk] = useState(0), [isMap, setIsMap] = useState(true);
  const [audio, setAudio] = useState(false), [hour, setHour] = useState(10), [weather, setWeather] = useState<Weather>("clear"), [filter, setFilter] = useState<RegionId | null>(null);
  const save = useSave(), toasts = useToasts(), openRef = useRef(open), begunRef = useRef(false), nearRef = useRef(near);
  useEffect(() => { openRef.current = open; nearRef.current = near; begunRef.current = begun; });

  const enter = useCallback((p: Place) => {
    sound.play("page");
    if (p.type === "region") setOpen({ t: "region", id: p.id as RegionId });
    else if (p.type === "project") setOpen({ t: "project", id: p.id });
    else if (p.type === "mark") { const m = markOf(p.id, marks)!; setOpen(m.of === "house" ? { t: "region", id: m.opens!.region, view: m.opens!.view } : { t: "mark", id: p.id }); }
    else if (p.type === "margin") { if (!getSave().margins.includes(p.id)) { earn(5); sound.play("magic"); } eng.current?.foundMargins.add(p.id); collect("margins", p.id); setOpen({ t: "margin", id: p.id }); }
    else { update((s) => ({ pins: s.pins.filter((q) => q.id !== p.id) })); }
  }, []);

  useEffect(() => {
    let dead = false, made: Engine | null = null, raf = 0;
    void import("@/game/engine").then(({ Engine }) => {
      if (dead || !canvas.current) return;
      const s = getSave();
      try {
        made = new Engine(canvas.current, {
          near: setNear, riding: setRiding, arrive: enter, hour: setHour,
          pick: (p) => { const e = eng.current!; if (!begunRef.current) return; sound.play("click"); if (nearRef.current?.id === p.id) enter(p); else e.rideTo(p.id); },
          discover: (id) => {
            if (!begunRef.current) { eng.current?.seen.delete(id); return; }
            const r = REGIONS.find((q) => q.id === id); collect("seen", id);
            if (r) { setBanner({ k: Date.now(), name: r.name, kind: r.kind }); sound.play("discover"); earn(3); }
          },
          pin: (x, z) => { if (!begunRef.current) return; const id = `pin${Date.now()}`; update((q) => ({ pins: [...q.pins.slice(-7), { id, x: Math.round(x), z: Math.round(z) }] })); sound.play("thud"); },
          blocked: () => toast("No dry way there", "Your horse looks at the water, then at you."),
          step: () => sound.play("hoof"),
        }, { marks, trail: s.trail, seen: s.seen, margins: s.margins, pos: s.pos, calm: matchMedia("(prefers-reduced-motion: reduce)").matches });
      } catch (e) { console.warn("WebGL is not available", e); setBroken(true); return; }
      eng.current = made; if (process.env.NODE_ENV === "development") (window as unknown as { realm: Engine }).realm = made;
      REGIONS.concat().forEach((r) => made!.setLabel(r.id, document.getElementById(`l-${r.id}`))); [...PROJECTS, ...marks].forEach((p) => made!.setLabel(p.id, document.getElementById(`l-${p.id}`)));
      made.pins = s.pins; made.setArms(drawBanner(s.arms));
      made.onLoad.then(() => { if (!dead) setReady(true); }).catch(() => setBroken(true));
      // The compass strip and map state follow the camera without re-rendering.
      const tick = () => { raf = requestAnimationFrame(tick); const e = eng.current; if (!e || !strip.current) return; compass(strip.current, e); const m = e.cam.zoomTo > 0.75; setIsMap((v) => (v === m ? v : m)); };
      tick();
    }).catch(() => setBroken(true));
    const keep = window.setInterval(() => { const e = eng.current; if (e && begunRef.current) update({ trail: [...e.trailData()], pos: [Math.round(e.rider.x), Math.round(e.rider.z)] }); }, 5000);
    return () => { dead = true; cancelAnimationFrame(raf); clearInterval(keep); made?.destroy(); eng.current = null; };
  }, [enter]);

  useEffect(() => { const e = eng.current; if (e) e.paused = !!open && open.t !== "project" && open.t !== "mark"; }, [open, ready]);
  useEffect(() => { eng.current?.setArms(drawBanner(save.arms)); }, [save.arms, ready]);
  useEffect(() => { const e = eng.current; if (!e) return; e.pins = save.pins; save.pins.forEach((p) => e.setLabel(p.id, document.getElementById(`l-${p.id}`))); }, [save.pins, ready]);
  useEffect(() => { if (eng.current) eng.current.weather = weather; sound.weather(weather, hour); }, [weather, hour, ready]);
  useEffect(() => { if (begun && save.quests.length >= QUESTS.length && !save.ending && !open) { update({ ending: true }); setTimeout(() => setOpen({ t: "ending" }), 1200); } }, [save.quests, save.ending, open, begun]);

  // The weather turns by itself until somebody takes charge of it.
  const ownWeather = useRef(true);
  useEffect(() => { if (!begun) return; const t = window.setInterval(() => { if (ownWeather.current && !openRef.current && !document.hidden) setWeather((["clear", "clear", "clear", "rain", "fog", "snow"] as const)[(Math.random() * 6) | 0]); }, 75000); return () => clearInterval(t); }, [begun]);

  const begin = () => {
    setBegun(true); begunRef.current = true; const e = eng.current!; e.titled = false; e.seen = new Set(getSave().seen); e.veil(); e.descend(0.34); sound.play("page");
    if (!getSave().started) { update({ started: true }); setTimeout(() => toast("You have the reins", matchMedia("(pointer:coarse)").matches ? "Tap the ground to ride there. Drag to look around, pinch to rise above the map." : "Click the ground to ride, or steer with WASD. Drag to look around, scroll to rise above the map.", "rider"), 2200); }
    setTimeout(() => canvas.current?.focus(), 50);
  };
  const travel = useCallback((id: string, thenEnter = false) => {
    const e = eng.current; if (!e) return; setOpen(null); setInk(Date.now()); sound.play("page");
    setTimeout(() => {
      e.jump(id); const p = e.places.find((q) => q.id === id);
      if (thenEnter && p) setTimeout(() => enter(p), 650);
      else if (Math.random() < 0.3) { const [a, b, c] = ENCOUNTERS[(Math.random() * ENCOUNTERS.length) | 0]; setTimeout(() => { toast(a, b); earn(c); }, 1100); }
    }, 520);
  }, [enter]);
  const light = (ids: string[]) => { const e = eng.current; if (!e) return; e.beacons = ids; setOpen(null); e.stop(); e.revealAll(); e.overview(); sound.play("discover"); toast(ids.length === 1 ? "One light in the city" : `${ids.length} lights in the city`, "Click one to ride there.", "sun"); };
  const skip = () => { if (riding) travel(riding.id, true); };
  const toggleSound = () => { const v = !audio; setAudio(v); sound.toggle(v); sound.weather(weather, hour); };
  const setTime = (h: number) => { if (eng.current) { eng.current.hour = h; setHour(h); } };

  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (!begunRef.current || openRef.current || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.target as HTMLElement)?.closest?.("input,textarea")) return;
      const k = ev.key.toLowerCase(), menu: Record<string, Tab> = { j: "journal", i: "satchel", k: "codex", h: "arms", t: "places", "/": "places", o: "world" };
      if ((k === "e" || k === "enter") && nearRef.current && !(ev.target as HTMLElement)?.closest?.("button,a")) { ev.preventDefault(); enter(nearRef.current); }
      else if (k === "m") { ev.preventDefault(); eng.current?.toggleMap(); sound.play("page"); }
      else if (menu[k]) { ev.preventDefault(); setOpen({ t: "menu", tab: menu[k] }); sound.play("page"); }
      else if (k === "escape") eng.current?.stop();
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [enter]);

  const close = () => { setOpen(null); sound.play("page"); };
  const label = (id: string, name: string, sub: string, cls: string, region: RegionId) => (
    <button key={id} id={`l-${id}`} data-on="0" tabIndex={-1} className={`label ${cls}${save.seen.includes(id) ? " seen" : ""}${filter && filter !== region ? " dim" : ""}`} onClick={() => { const e = eng.current!; const p = e.places.find((q) => q.id === id)!; if (nearRef.current?.id === id) enter(p); else { sound.play("click"); e.rideTo(id); } }}>
      <span>{name}</span><small>{sub}</small>
    </button>
  );

  if (broken) return (
    <main className="fallback"><Cut name="keep" h={220} eager /><h1>The map will not unroll here</h1><p>This device could not start the 3D realm. The whole portfolio is also written out as a plain page.</p><Link className="btn" href="/scroll">Read the scroll</Link></main>
  );
  const toy = open?.t === "region" ? REGIONS.find((r) => r.id === open.id)! : null, Toy = toy && TOYS[toy.id], proj = open?.t === "project" ? PROJECTS.find((p) => p.id === open.id)! : null, mark = open?.t === "mark" ? markOf(open.id, marks)! : null, marg = open?.t === "margin" ? MARGINALIA.find((m) => m.id === open.id)! : null;
  return (
    <main className={`realm${begun ? " begun" : ""}${ready ? " ready" : ""}`}>
      <h1 className="sr">TutlaMC, a portfolio you can ride through</h1>
      <div className="unroll"><canvas ref={canvas} tabIndex={0} aria-label="Map of the realm. Use the Places menu to travel without the map." /></div>
      <div className="vignette" aria-hidden />
      <div className="labels" hidden={!begun}>
        {REGIONS.map((r) => label(r.id, r.name, r.kind, "region", r.id))}
        {PROJECTS.map((p) => label(p.id, p.name, p.kind, `project ${p.status ?? ""}`, p.region))}
        {marks.map((m) => label(m.id, m.name, m.sub, "mark", m.opens?.region ?? "square"))}
        {save.pins.map((p) => <button key={p.id} id={`l-${p.id}`} data-on="0" className="label pin" onClick={() => update((s) => ({ pins: s.pins.filter((q) => q.id !== p.id) }))} aria-label="Remove this mark"><span>Your mark</span><small>Remove</small></button>)}
      </div>

      {!begun && (
        <section className="title" aria-label="Title">
          <p className="over">Tutla Studios · founder and lead developer</p>
          <p className="name">TutlaMC</p>
          <p className="lede">A portfolio in the shape of a city. Ride in and see the work.</p>
          <div className="links"><button className="btn big" onClick={begin} disabled={!ready}>{ready ? (save.started ? "Ride on" : "Ride in") : "Drawing the map…"}</button><Link className="btn big ghost" href="/scroll">Read the scroll</Link></div>
          <p className="quiet">In a hurry? The scroll has everything on one page.</p>
        </section>
      )}

      {begun && <>
        <header className="hud-top">
          <div className="compass" ref={strip} aria-hidden><i /></div>
          <p className="clock">{String(hour).padStart(2, "0")}:00 · {weather === "clear" ? (hour > 20 || hour < 6 ? "Clear night" : "Fair") : weather[0].toUpperCase() + weather.slice(1)}</p>
        </header>
        <button className="crest" onClick={() => setOpen({ t: "menu", tab: "arms" })} aria-label="Your coat of arms"><Shield arms={save.arms} size={46} /><span>{save.arms.name || "A Nameless Rider"}<small>{save.coins} groschen</small></span></button>
        <nav className="hud-nav" aria-label="Menus">
          {([["M", isMap ? "Ride" : "Map", () => { eng.current?.toggleMap(); sound.play("page"); }], ["T", "Places", () => setOpen({ t: "menu", tab: "places" })], ["J", "Journal", () => setOpen({ t: "menu", tab: "journal" })], ["K", "Codex", () => setOpen({ t: "menu", tab: "codex" })], ["I", "Satchel", () => setOpen({ t: "menu", tab: "satchel" })], ["O", "World", () => setOpen({ t: "menu", tab: "world" })]] as [string, string, () => void][]).map(([k, n, f]) => <button key={n} onClick={f}><kbd>{k}</kbd>{n}</button>)}
          <button onClick={toggleSound} aria-pressed={audio}><kbd>♪</kbd>{audio ? "Sound on" : "Sound off"}</button>
          <Link href="/scroll"><kbd>§</kbd>Scroll</Link>
        </nav>
        {isMap && <div className="legend" role="group" aria-label="Show on map">{REGIONS.filter((r) => r.city || r.id === "guild").map((r) => <button key={r.id} aria-pressed={filter === r.id} onClick={() => setFilter(filter === r.id ? null : r.id)}><Cut name={r.art} h={24} />{r.kind}</button>)}</div>}
        <div className="zoom"><button onClick={() => eng.current?.zoomBy(-0.14)} aria-label="Closer">+</button><button onClick={() => eng.current?.zoomBy(0.14)} aria-label="Higher">−</button></div>
        <div className="prompt" aria-live="polite">
          {riding && riding.type !== "pin" ? <><span>Riding to <b>{riding.name}</b></span><button className="btn small" onClick={skip}>Skip the ride</button></>
            : near && !open ? <button className="btn" onClick={() => enter(near)}><kbd>E</kbd>{near.type === "region" ? `Enter ${near.name}` : near.type === "margin" ? "Look closer" : near.type === "mark" ? near.name : `Look at ${near.name}`}</button> : null}
        </div>
        {banner && <div className="found" key={banner.k} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setBanner(null); }}><small>{banner.kind}</small><strong>{banner.name}</strong></div>}
      </>}
      {ink > 0 && <div className="ink" key={ink} aria-hidden onAnimationEnd={() => setInk(0)} />}
      <div className="toasts" role="status">{toasts.map((t) => <div key={t.id} className="toast">{t.art && <Cut name={t.art} h={44} />}<div><b>{t.title}</b>{t.text && <p>{t.text}</p>}</div></div>)}</div>

      {toy && Toy && <Dialog key={`${toy.id}${open?.t === "region" ? open.view ?? "" : ""}`} label={toy.name} onClose={close} className={`wide r-${toy.id}`}>
        <header className="place-head"><Cut name={toy.art} h={92} eager /><div><p className="kind">{toy.kind}</p><h2>{toy.name}</h2><p>{toy.blurb}</p></div></header>
        <Toy stats={stats} view={open?.t === "region" ? open.view : undefined} onProject={(id) => setOpen({ t: "project", id })} onTravel={(id) => travel(id, true)} onLight={light} />
      </Dialog>}
      {proj && <Dialog label={proj.name} onClose={close} className="card"><Cut name={proj.art} h={150} className={`card-art ${proj.status ?? ""}`} eager /><ProjectBody p={proj} stats={stats} /></Dialog>}
      {mark && <Dialog label={mark.name} onClose={close} className="card"><MarkBody m={mark} stats={stats} onOpen={(o) => setOpen({ t: "region", id: o.region, view: o.view })} /></Dialog>}
      {marg && <Dialog label={marg.name} onClose={close} className="card"><Cut name={marg.art} h={190} className="card-art bob" eager /><p className="kind">Marginalia, {save.margins.length} of {MARGINALIA.length}</p><h3>{marg.name}</h3><p>{marg.note}</p></Dialog>}
      {open?.t === "menu" && <Dialog label="Menu" onClose={close} className="wide menu"><Menu marks={marks} tab={open.tab} setTab={(tab) => setOpen({ t: "menu", tab })} stats={stats} onProject={(id) => setOpen({ t: "project", id })} onTravel={(id) => travel(id)} onRide={(id) => { setOpen(null); eng.current?.rideTo(id); }} explored={() => eng.current?.explored() ?? 0} hour={hour} setHour={setTime} weather={weather} setWeather={(w) => { ownWeather.current = false; setWeather(w); }} revealAll={() => { eng.current?.revealAll(); toast("The map is whole", "All its ink at once."); }} onEnding={() => setOpen({ t: "ending" })} /></Dialog>}
      {open?.t === "ending" && <Dialog label="The last page" onClose={() => { close(); eng.current?.celebrate(); sound.play("win"); }} className="card ending"><Cut name="dragon" h={170} className="card-art bob" eager /><p className="kind">The last page</p><h3>Here be the maker</h3><p>You rode every road, beat the innkeeper and spoke to the snail. There is nothing left to unlock, so here is the truth of it: every house on this map is something that was built, broken, and mostly fixed again.</p><p>If you would like to build something together, the ravens are fed and waiting.</p><div className="links"><button className="btn" onClick={() => travel("ravens", true)}>To the Raven Post</button><button className="btn ghost" onClick={() => { close(); eng.current?.celebrate(); sound.play("cheer"); }}>Release the dragons</button></div></Dialog>}
    </main>
  );
}

function compass(el: HTMLDivElement, e: Engine) {
  if (!el.dataset.made) {
    el.dataset.made = "1";
    [["N", 0], ["E", 90], ["S", 180], ["W", 270], ["·", 45], ["·", 135], ["·", 225], ["·", 315]].forEach(([t, a]) => { const s = document.createElement("b"); s.textContent = t as string; s.dataset.a = String(a); el.append(s); });
    REGIONS.forEach((r) => { const s = document.createElement("img"); s.src = picUrl(r.art); s.alt = ""; s.dataset.r = r.id; el.append(s); });
  }
  const head = (-e.cam.yaw * 180) / Math.PI, w = el.clientWidth;
  for (const c of el.children as unknown as HTMLElement[]) {
    let a: number; if (c.dataset.a) a = Number(c.dataset.a); else if (c.dataset.r) { const p = e.places.find((q) => q.id === c.dataset.r)!; a = (Math.atan2(p.x - e.rider.x, -(p.z - e.rider.z)) * 180) / Math.PI; } else continue;
    const d = ((a - head + 540) % 360) - 180, x = (d / 100) * w * 0.5; c.style.transform = `translate(${x.toFixed(1)}px,0) translateX(-50%)`; c.style.opacity = String(Math.max(0, Math.min(1, 1.25 - Math.abs(d) / 80)));
  }
}
