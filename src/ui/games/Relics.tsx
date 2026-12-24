"use client";
import { useEffect, useRef, useState } from "react";
import { ACCOLADES, type Stats } from "@/data/realm";
import type { Hall as HallEngine } from "@/game/hall";
import { sound } from "@/game/audio";

export default function Relics({ stats }: { stats: Stats }) {
  const cv = useRef<HTMLCanvasElement>(null), eng = useRef<HallEngine | null>(null), [near, setNear] = useState(0), [held, setHeld] = useState<number | null>(null), [flat, setFlat] = useState(false);
  const pick = (i: number) => { if (i < 0) { setHeld(null); sound.play("thud"); return; } setHeld(i); eng.current?.hold(i); sound.play("discover"); }, pickRef = useRef(pick); useEffect(() => { pickRef.current = pick; });
  useEffect(() => { let dead = false; void import("@/game/hall").then(({ Hall: H }) => { if (dead || !cv.current) return; try { eng.current = new H(cv.current, ACCOLADES, { near: setNear, pick: (i) => pickRef.current(i) }); } catch { setFlat(true); } }).catch(() => setFlat(true)); return () => { dead = true; eng.current?.destroy(); eng.current = null; }; }, []);
  const a = held !== null ? ACCOLADES[held] : null;
  const step = (d: number) => { const n = Math.max(0, Math.min(ACCOLADES.length - 1, near + d)); if (eng.current) { eng.current.held = null; eng.current.goto(n); } setHeld(null); sound.play("hoof"); };
  return (
    <>
      {!flat && <div className="hall"><canvas ref={cv} aria-label="The great hall. Use the buttons below to walk and to lift relics." />
        {a ? <div className="plaque" key={a.id} aria-live="polite"><h3>{a.title}</h3><p className="value">{a.value(stats)}</p><p>{a.desc}</p>{a.source && <p className="quiet">Source: {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">{a.source}</a> : a.source}</p>}<p className="quiet">Drag to turn it.</p></div> : <p className="tag">{ACCOLADES[near].title}</p>}
        <div className="hallbar"><button className="btn small ghost" onClick={() => step(-1)} disabled={!near && held === null}>Back</button><button className="btn small" onClick={() => (held !== null ? eng.current?.drop() : pick(near))}>{held !== null ? "Put it back" : "Lift the relic"}</button><button className="btn small ghost" onClick={() => step(1)} disabled={near >= ACCOLADES.length - 1}>Onward</button></div></div>}
      {flat && <p className="call">This device could not start the 3D hall. Every award is also listed on the page.</p>}
    </>
  );
}
