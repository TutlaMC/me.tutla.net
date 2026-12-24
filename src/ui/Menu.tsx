"use client";
import { useMemo, useState } from "react";
import { MARKS } from "@/data/landmarks";
import { MARGINALIA, PROJECTS, QUESTS, REGIONS, type Stats } from "@/data/realm";
import type { Weather } from "@/game/engine";
import { rank, reputation, resetSave, toast, useSave } from "@/game/save";
import { ArmsMaker } from "./arms";
import { Cut } from "./bits";

export type Tab = "places" | "journal" | "codex" | "satchel" | "arms" | "world";
const TABS: [Tab, string][] = [["places", "Places"], ["journal", "Journal"], ["codex", "Codex"], ["satchel", "Satchel"], ["arms", "Arms"], ["world", "World"]];
interface Props { tab: Tab; setTab: (t: Tab) => void; stats: Stats; onProject: (id: string) => void; onTravel: (id: string) => void; onRide: (id: string) => void; explored: () => number; hour: number; setHour: (h: number) => void; weather: Weather; setWeather: (w: Weather) => void; revealAll: () => void; onEnding: () => void }

export default function Menu(p: Props) {
  const save = useSave(), [q, setQ] = useState(""), [sure, setSure] = useState(false), [seenPart] = useState(p.explored);
  const hits = useMemo(() => { const k = q.trim().toLowerCase(); return (x: string) => !k || x.toLowerCase().includes(k); }, [q]);
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Menu sections">{TABS.map(([t, n]) => <button key={t} role="tab" aria-selected={p.tab === t} onClick={() => p.setTab(t)}>{n}</button>)}</div>
      <div role="tabpanel" className="tabpanel" key={p.tab}>
        {p.tab === "places" && <>
          <label className="field search">Find a place, project or skill<input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try Java, Discord or tavern" /></label>
          <div className="places">{REGIONS.map((r) => {
            const mine = PROJECTS.filter((x) => (x.region === r.id || x.also === r.id) && hits(`${x.name} ${x.kind} ${x.tech.join(" ")} ${r.name}`)); const spots = q.trim() ? MARKS.filter((m) => m.opens?.region === r.id && hits(`${m.name} ${m.sub}`)) : []; if (!mine.length && !spots.length && !hits(`${r.name} ${r.kind}`)) return null;
            return <section key={r.id}><header><Cut name={r.art} h={52} /><div><h3>{r.name}</h3><p className="quiet">{r.toy}</p></div><button className="btn small" onClick={() => p.onTravel(r.id)}>Fast travel</button><button className="btn small ghost" onClick={() => p.onRide(r.id)}>Ride</button></header>
              {!!mine.length && <ul>{mine.map((x) => <li key={x.id}><button onClick={() => p.onProject(x.id)}>{x.name}<small>{x.kind}</small></button></li>)}</ul>}{!!spots.length && <ul>{spots.map((m) => <li key={m.id}><button onClick={() => p.onTravel(m.id)}>{m.name}<small>{m.sub}</small></button></li>)}</ul>}</section>;
          })}</div></>}
        {p.tab === "journal" && <>
          <h2>Journal</h2><p>{save.quests.length} of {QUESTS.length} quests done. You are known here as: <b>{rank(save)}</b>, with {reputation(save)} renown.</p>
          <ol className="quests">{QUESTS.map((k) => { const done = save.quests.includes(k.id); return <li key={k.id} className={done ? "done" : ""}><b>{k.name}</b><span>{k.text}</span><small>{done ? "Done" : progress(k.id, save) ?? `${k.reward} groschen`}</small></li>; })}</ol>
          {save.ending && <button className="btn" onClick={p.onEnding}>Reread the last page</button>}</>}
        {p.tab === "codex" && <>
          <h2>Codex of the margins</h2><p>Scribes hid creatures in the edges of their books. Seven of them got loose in this one. Look off the roads.</p>
          <div className="codex">{MARGINALIA.map((m) => { const got = save.margins.includes(m.id); return <figure key={m.id} className={got ? "" : "unknown"}><Cut name={m.art} h={96} /><figcaption><b>{got ? m.name : "Not yet met"}</b>{got && <p>{m.note}</p>}</figcaption></figure>; })}</div></>}
        {p.tab === "satchel" && <>
          <h2>Satchel</h2><p>{save.coins} groschen, {save.wins} {save.wins === 1 ? "victory" : "victories"} and whatever you have picked up.</p>
          {save.items.length ? <ul className="items">{save.items.map((i) => { const [a, n] = i.split("|"); return <li key={i}><Cut name={a} h={74} /><span>{n}</span></li>; })}</ul> : <p className="quiet">Empty so far. The anvil, the lists and the tavern all give things away to people who try.</p>}</>}
        {p.tab === "arms" && <><h2>Your coat of arms</h2><p>It flies on the banner behind your horse.</p><ArmsMaker /></>}
        {p.tab === "world" && <>
          <h2>The world</h2><p>{Math.round(seenPart * 100)}% of the land explored.</p>
          <label className="field">Hour of the day, {String(p.hour).padStart(2, "0")}:00<input type="range" min={0} max={23} value={p.hour} onChange={(e) => p.setHour(Number(e.target.value))} /></label>
          <fieldset><legend>Weather</legend><div className="chips">{(["clear", "rain", "snow", "fog"] as const).map((w) => <button key={w} aria-pressed={p.weather === w} onClick={() => p.setWeather(w)}>{w[0].toUpperCase() + w.slice(1)}</button>)}</div></fieldset>
          <fieldset><legend>Riding</legend><dl className="keys"><dt>WASD, arrows</dt><dd>Steer</dd><dt>Click</dt><dd>Ride there</dd><dt>Drag</dt><dd>Look around</dd><dt>Right-drag, Q, R</dt><dd>Turn the view</dd><dt>Scroll, + −</dt><dd>Rise and fall</dd><dt>Right-click, long press</dt><dd>Plant a banner</dd></dl></fieldset>
          <div className="links"><button className="btn ghost" onClick={p.revealAll}>Reveal the whole map</button>{sure ? <button className="btn" onClick={() => { resetSave(); toast("A clean page"); setTimeout(() => location.reload(), 500); }}>Yes, erase my progress</button> : <button className="btn ghost" onClick={() => setSure(true)}>Start over</button>}<a className="btn ghost" href="/credits">Art credits</a></div></>}
      </div>
    </>
  );
}
const progress = (id: string, s: ReturnType<typeof useSave>) => ({ roads: `${REGIONS.filter((r) => s.seen.includes(r.id)).length} of ${REGIONS.length}`, doors: `${Math.min(6, s.doors.length)} of 6`, iron: `${Math.min(3, s.pairs.length)} of 3`, torch: `${s.camps.length} of 8`, relics: `${Math.min(4, s.relics.length)} of 4`, margins: `${s.margins.length} of 7` } as Record<string, string>)[id];
