"use client";
import { useEffect, useRef, useState } from "react";
import { ACCOLADES, MUNS, QUESTS } from "@/data/realm";
import type { Hall as HallEngine } from "@/game/hall";
import { sound } from "@/game/audio";
import { collect, rank, useSave } from "@/game/save";
import { benches, chair, seating } from "@/game/council";
import { Cut } from "../bits";
import type { ToyProps } from "../Realm";

export default function Hall({ stats }: ToyProps) {
  const cv = useRef<HTMLCanvasElement>(null), eng = useRef<HallEngine | null>(null), [near, setNear] = useState(0), [held, setHeld] = useState<number | null>(null), [flat, setFlat] = useState(false), save = useSave();
  const pick = (i: number) => { if (i < 0) { setHeld(null); sound.play("thud"); return; } setHeld(i); eng.current?.hold(i); collect("relics", ACCOLADES[i].id); sound.play("discover"); }, pickRef = useRef(pick); useEffect(() => { pickRef.current = pick; });
  useEffect(() => { let dead = false; void import("@/game/hall").then(({ Hall: H }) => { if (dead || !cv.current) return; try { eng.current = new H(cv.current, ACCOLADES, { near: setNear, pick: (i) => pickRef.current(i) }); } catch { setFlat(true); } }).catch(() => setFlat(true)); return () => { dead = true; eng.current?.destroy(); eng.current = null; }; }, []);
  const a = held !== null ? ACCOLADES[held] : null;
  const step = (d: number) => { const n = Math.max(0, Math.min(ACCOLADES.length - 1, near + d)); if (eng.current) { eng.current.held = null; eng.current.goto(n); } setHeld(null); sound.play("hoof"); };
  return (
    <>
      {!flat && <div className="hall"><canvas ref={cv} aria-label="The great hall. Use the buttons below to walk and to lift relics." />
        {a ? <div className="plaque" key={a.id} aria-live="polite"><h3>{a.title}</h3><p className="value">{a.value(stats)}</p><p>{a.desc}</p>{a.source && <p className="quiet">Source: {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">{a.source}</a> : a.source}</p>}<p className="quiet">Drag to turn it.</p></div> : <p className="tag">{ACCOLADES[near].title}</p>}
        <div className="hallbar"><button className="btn small ghost" onClick={() => step(-1)} disabled={!near && held === null}>Back</button><button className="btn small" onClick={() => (held !== null ? eng.current?.drop() : pick(near))}>{held !== null ? "Put it back" : "Lift the relic"}</button><button className="btn small ghost" onClick={() => step(1)} disabled={near >= ACCOLADES.length - 1}>Onward</button></div></div>}
      <section className="shelf"><h3>The roll of honour</h3><ul className="honours">{ACCOLADES.map((q) => <li key={q.id}><Cut name={q.art} h={56} /><span><b>{q.title}</b><span>{q.value(stats)}</span><small>{q.desc}{q.source && ` Source: ${q.source}.`}</small></span></li>)}</ul></section>
      <Council />
      <section className="shelf"><h3>Your own deeds</h3><p>{save.quests.length ? `${save.arms.name || "A Nameless Rider"}, ${rank(save).toLowerCase()}. Honoured for: ${QUESTS.filter((k) => save.quests.includes(k.id)).map((k) => k.name).join(", ")}.` : "Nothing hung here yet. Finish a quest from your journal and it goes on this wall."}</p></section>
    </>
  );
}

/** The Model UN record as a council chamber. Every entry in MUNS takes a seat, and the benches grow to fit. */
function Council() {
  const [at, setAt] = useState(0), rows = benches(MUNS.length);
  const seats = seating(rows), size = chair(seats);
  // The newest conference sits nearest the middle of the front bench.
  const order = seats.map((s, i) => ({ s, i, d: Math.hypot(s.x - 50, (94 - s.y) * 0.6) + Math.abs(s.x - 50) * 0.4 + rows.findIndex((_, r) => i < rows.slice(0, r + 1).reduce((a, b) => a + b, 0)) * 100 })).sort((a, b) => a.d - b.d), muns = [...MUNS].sort((a, b) => b.year - a.year), taken = new Map(order.slice(0, muns.length).map((o, k) => [o.i, k])), m = muns[at], awards = muns.filter((q) => q.award).length;
  return (
    <section className="shelf"><h3>The council chamber</h3><p>Model United Nations. {MUNS.length} {MUNS.length === 1 ? "conference" : "conferences"} and {awards} {awards === 1 ? "award" : "awards"} on record. Empty chairs are waiting for the next ones.</p>
      <div className="council">
        <div className="chamber" style={{ ["--s" as string]: `${size}%` }}>{seats.map((s, i) => { const k = taken.get(i), q = k === undefined ? null : muns[k]; const pos = { left: `${s.x}%`, top: `${s.y}%`, ["--i" as string]: i };
          return q ? <button key={i} className="seat taken" style={pos} aria-pressed={k === at} aria-label={`${q.conference} ${q.year}, ${q.committee}`} onClick={() => { setAt(k!); sound.play("click"); }}><b>{q.short ?? q.committee}</b></button> : <i key={i} className="seat" style={pos} aria-hidden />; })}<div className="dais" aria-hidden><Cut name="p_king" h={84} /></div></div>
        {m && <div className="minutes" key={at} aria-live="polite"><p className="quiet">{m.year}</p><h4>{m.conference}</h4>{m.award && <p className="value">{m.award}</p>}<dl><div><dt>Committee</dt><dd>{m.committee}</dd></div>{m.portfolio && <div><dt>Portfolio</dt><dd>{m.portfolio}</dd></div>}{m.role && <div><dt>Role</dt><dd>{m.role}</dd></div>}</dl>{m.note && <p>{m.note}</p>}{m.url && <p><a href={m.url} target="_blank" rel="noopener noreferrer">Read more</a></p>}</div>}
      </div>
    </section>
  );
}
