"use client";
import dynamic from "next/dynamic";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { MARGINALIA, regionOf, type RegionId, type Stats } from "@/data/realm";
import { sound } from "@/game/audio";
import { Cut, Dialog } from "./bits";

export interface RoomProps { stats: Stats; id: RegionId }
const wait = () => <p className="quiet unlocking" role="status">Unlocking the door…</p>;
const Quarter = dynamic(() => import("./rooms/Quarter"), { loading: wait });

/** Sections that open in place. `slug` makes the link: /#skills-open. */
const ROOMS: Partial<Record<RegionId, { slug: string; open: string; Body: ComponentType<RoomProps> }>> = {
  keep: { slug: "about", open: "Open the book", Body: dynamic(() => import("./rooms/Book"), { loading: wait }) },
  ravens: { slug: "contact", open: "Open the Raven Post", Body: dynamic(() => import("./rooms/Ravens"), { loading: wait }) },
  square: { slug: "square", open: "Knock on the doors", Body: dynamic(() => import("./rooms/Square"), { loading: wait }) },
  tusan: { slug: "tusan", open: "Open the quarter", Body: Quarter }, discord: { slug: "discord", open: "Open the quarter", Body: Quarter },
  modrinth: { slug: "minecraft", open: "Open the quarter", Body: Quarter }, games: { slug: "games", open: "Open the quarter", Body: Quarter },
};
/** Skills hold a game, but do not open. */
type Place = RegionId | "skills";
/** Games open over the page. Their link is /#play-stage. */
const GAMES = {
  anvil: { at: "skills", name: "The Anvil", play: "Strike the anvil", art: "r_hammer", text: "Lay two skills on it and see what I made with both.", Body: dynamic(() => import("./games/Anvil"), { loading: wait }) },
  relics: { at: "hall", name: "The Great Hall", play: "Walk the 3D hall", art: "hall", text: "Lift the relics off their plinths and look them over.", Body: dynamic(() => import("./games/Relics"), { loading: wait }) },
  stage: { at: "tusan", name: "The Stage", play: "Put on a play", art: "p_scribe", text: "Write the lines, raise the curtain, and the scribe acts them out.", Body: dynamic(() => import("./games/Stage"), { loading: wait }) },
  case: { at: "games", name: "The Playhouse", play: "Solve a case", art: "playhouse", text: "Something is missing, and somebody here took it.", Body: dynamic(() => import("./games/Case"), { loading: wait }) },
} satisfies Record<string, { at: Place; name: string; play: string; art: string; text: string; Body: ComponentType<{ stats: Stats }> }>;
type GameId = keyof typeof GAMES;
const gamesAt = (id: Place) => (Object.keys(GAMES) as GameId[]).filter((g) => GAMES[g].at === id);

type Panel = { t: "game"; id: GameId } | { t: "margin"; id: string } | null;
interface View { rooms: RegionId[]; panel: Panel }
interface Halls { stats: Stats; view: View; open: (id: RegionId) => void; close: (id: RegionId) => void; show: (p: NonNullable<Panel>) => void; focus: { current: string } }
const Ctx = createContext<Halls | null>(null);
export const useHalls = () => useContext(Ctx)!;

const linkOf = (p: Panel) => (p?.t === "game" ? `#play-${p.id}` : "");
function fromHash(): { room?: RegionId; panel: Panel } {
  const h = location.hash.slice(1);
  if (h.startsWith("play-") && Object.hasOwn(GAMES, h.slice(5))) return { panel: { t: "game", id: h.slice(5) as GameId } };
  return { room: (Object.keys(ROOMS) as RegionId[]).find((k) => `${ROOMS[k]!.slug}-open` === h), panel: null };
}
/** An address that names something no longer open would open it again on reload. */
const address = (v: View) => { const h = fromHash(), stale = h.room ? !v.rooms.includes(h.room) : h.panel ? linkOf(v.panel) !== location.hash : false; return location.pathname + location.search + (stale ? "" : location.hash); };

/** Holds what is open. Every opening is a step in the browser's history, so Back closes it and lands on the same spot. */
export function Halls({ stats, children }: { stats: Stats; children: ReactNode }) {
  const [view, setView] = useState<View>({ rooms: [], panel: null }), now = useRef(view), focus = useRef(""), router = useRef<object>({}), want = useRef<View | null>(null);
  const api = useMemo(() => {
    const set = (v: View) => { now.current = v; setView(v); };
    // Next reloads the page on going back to an entry without its own marks. A plain #link makes such entries, so carry the marks over them.
    const marks = () => { const s = history.state; if (s?.__NA) { router.current = { __NA: s.__NA, __PRIVATE_NEXTJS_INTERNALS_TREE: s.__PRIVATE_NEXTJS_INTERNALS_TREE }; return {}; } return router.current; };
    const push = (v: View, by: string, hash: string) => {
      if (!history.state?.realm) history.replaceState({ ...marks(), realm: { ...now.current } }, ""); // so that Back knows what was open here
      history.pushState({ ...marks(), realm: { ...v, by } }, "", hash || undefined); set(v);
    };
    const replace = (v: View) => { history.replaceState({ ...marks(), realm: { ...v, by: history.state?.realm?.by } }, "", address(v)); set(v); };
    const drop = (v: View, by: string) => { if (history.state?.realm?.by === by) { want.current = v; history.back(); } else replace(v); };
    return {
      set, marks, replace, focus,
      open: (id: RegionId) => { sound.play("page"); focus.current = id; if (!now.current.rooms.includes(id)) push({ rooms: [...now.current.rooms, id], panel: null }, id, `#${ROOMS[id]!.slug}-open`); else document.getElementById(`${ROOMS[id]!.slug}-open`)?.scrollIntoView(); },
      close: (id: RegionId) => { sound.play("page"); focus.current = `shut ${id}`; drop({ rooms: now.current.rooms.filter((r) => r !== id), panel: null }, id); },
      show: (panel: NonNullable<Panel>) => { sound.play("page"); push({ ...now.current, panel }, "panel", linkOf(panel)); },
      hide: () => { sound.play("page"); drop({ ...now.current, panel: null }, "panel"); },
    };
  }, []);
  useEffect(() => {
    const read = (s: { rooms?: unknown; panel?: Panel } | undefined) => {
      if (s && Array.isArray(s.rooms)) return api.set({ rooms: s.rooms.filter((r) => Object.hasOwn(ROOMS, r)), panel: s.panel ?? null });
      const h = fromHash(), rooms = now.current.rooms; if (h.room) focus.current = h.room;
      api.set({ rooms: h.room && !rooms.includes(h.room) ? [...rooms, h.room] : rooms, panel: h.panel });
    };
    const pop = (e: PopStateEvent) => { const v = want.current; want.current = null; if (v) api.replace(v); else read(e.state?.realm); };
    api.marks(); read(history.state?.realm); addEventListener("popstate", pop); return () => removeEventListener("popstate", pop);
  }, [api]);

  const p = view.panel, game = p?.t === "game" && Object.hasOwn(GAMES, p.id) ? GAMES[p.id] : null, beast = p?.t === "margin" ? MARGINALIA.find((m) => m.id === p.id) : null;
  return (
    <Ctx.Provider value={{ stats, view, open: api.open, close: api.close, show: api.show, focus }}>
      {children}
      {game ? <Dialog key={game.name} label={game.name} onClose={api.hide} className="wide game"><header className="place-head"><Cut name={game.art} h={92} eager /><div><p className="kind">{game.at === "skills" ? "Skills" : regionOf(game.at).name}</p><h2>{game.name}</h2><p>{game.text}</p></div><SoundSwitch /></header><game.Body stats={stats} /></Dialog>
        : beast ? <Dialog label={beast.name} onClose={api.hide} className="card"><Cut name={beast.art} h={190} className="card-art bob" eager /><p className="kind">In the margins</p><h3>{beast.name}</h3><p>{beast.note}</p></Dialog> : null}
    </Ctx.Provider>
  );
}

function SoundSwitch() {
  const [on, setOn] = useState(sound.on);
  return <button className="btn ghost small sound" aria-pressed={on} onClick={() => { sound.toggle(!on); setOn(!on); }}>{on ? "Sound on" : "Sound off"}</button>;
}
function Plays({ id }: { id: Place }) {
  const { show } = useHalls();
  return gamesAt(id).map((g) => <button key={g} id={`play-${g}`} className="btn ghost play" aria-haspopup="dialog" onClick={() => show({ t: "game", id: g })}>{GAMES[g].play}</button>);
}
/** The buttons that open a section and start its games. While the section is open, the open section carries them. */
export function Bar({ id }: { id: Place }) {
  const { view, open, focus } = useHalls(), at = id === "skills" ? null : id, room = at && ROOMS[at], on = !!at && view.rooms.includes(at), ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const b = ref.current; if (on || !b || focus.current !== `shut ${id}`) return; focus.current = "";
    b.focus({ preventScroll: true }); const r = b.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) b.scrollIntoView({ block: "center", behavior: "instant" });
  }, [on, id, focus]);
  if (on || (!room && !gamesAt(id).length)) return null;
  return <div className="links bar">{at && room && <button ref={ref} id={`${room.slug}-open`} className="btn" aria-expanded={false} onClick={() => open(at)}>{room.open}<span className="sr">, {regionOf(at).name}</span></button>}<Plays id={id} /></div>;
}
/** Shows its children until it is opened. Then the building's fuller version takes their place, so nothing is on the page twice. */
export function Room({ id, children }: { id: RegionId; children: ReactNode }) {
  return ROOMS[id] ? <Opening id={id}>{children}</Opening> : children;
}
function Opening({ id, children }: { id: RegionId; children: ReactNode }) {
  const { stats, view, close, focus } = useHalls(), on = view.rooms.includes(id), ref = useRef<HTMLElement>(null), { slug, Body } = ROOMS[id]!, r = regionOf(id);
  useEffect(() => {
    if (!on) return; const el = ref.current!; if (focus.current !== id) return; focus.current = "";
    el.focus({ preventScroll: true }); const top = el.getBoundingClientRect().top; if (top < 60 || top > innerHeight * 0.75) el.scrollIntoView({ block: "start", behavior: "instant" });
  }, [on, id, focus]);
  return <>
    <div className="folded" hidden={on}>{children}</div>
    {on && <article className={`room r-${id}`} id={`${slug}-open`} ref={ref} tabIndex={-1} aria-label={r.name}>
      <header className="place-head"><Cut name={r.art} h={92} eager /><div><p className="kind">{r.kind}</p><h3 className="room-name">{r.name}</h3><p>{r.blurb}</p></div><div className="links"><button className="btn" aria-expanded onClick={() => close(id)}>Close<span className="sr"> {r.name}</span></button><Plays id={id} /></div></header>
      <div className="room-body"><Body stats={stats} id={id} /></div>
      <div className="links center"><button className="btn ghost" onClick={() => close(id)}>Close {r.name}</button></div>
    </article>}
  </>;
}

/** One of the seven animals in the margins. */
export function Creature({ id, side = "left" }: { id: string; side?: "left" | "right" }) {
  const { show } = useHalls(), m = MARGINALIA.find((q) => q.id === id)!;
  return <button className={`creature ${side}`} aria-label={m.name} aria-haspopup="dialog" onClick={() => { sound.play("magic"); show({ t: "margin", id }); }}><Cut name={m.art} h={56} /></button>;
}
