"use client";
import { useRef, useState } from "react";
import { inRegion } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, finish, useSave } from "@/game/save";
import { Cut, ProjectBody } from "../bits";
import type { ToyProps } from "../Realm";

const SPOTS = [[18, 32], [72, 28], [38, 66], [80, 80], [16, 86], [50, 40], [60, 90], [88, 52]];
// Terraces along five lanes, with a gap in each where a way through goes.
const LANES = Array.from({ length: 45 }, (_, i) => ({ x: (i % 9) * 12.4 + (((i / 9) | 0) % 2) * 6 - 2 + ((i * 7) % 5) * 0.5, y: 20 + ((i / 9) | 0) * 21, a: ["c_old1", "c_old3", "c_old4", "c_pale1", "c_wood2", "c_old2", "c_red4"][(i * 5) % 7], h: 78 })).filter((_, i) => i % 9 !== (((i / 9) | 0) * 4 + 2) % 9);
export default function OldTown({ stats }: ToyProps) {
  const camps = inRegion("oldtown"), field = useRef<HTMLDivElement>(null), save = useSave(), [at, setAt] = useState<string | null>(null), p = camps.find((c) => c.id === at), found = camps.filter((c) => save.camps.includes(c.id)).length, all = found >= camps.length;
  const light = (x: number, y: number) => { field.current?.style.setProperty("--x", `${x}px`); field.current?.style.setProperty("--y", `${y}px`); };
  const find = (id: string) => { setAt(id); sound.play("page"); collect("camps", id); if (camps.every((c) => c.id === id || save.camps.includes(c.id))) finish("torch"); };
  return (
    <>
      <p>The lamps are out in the old lanes. Move your torch around and look for lived-in rooms. {found} of {camps.length} found.</p>
      <div className={`dark${all ? " dawn" : ""}`} ref={field} onPointerMove={(e) => { const r = field.current!.getBoundingClientRect(); light(e.clientX - r.left, e.clientY - r.top); }} onPointerDown={(e) => { const r = field.current!.getBoundingClientRect(); light(e.clientX - r.left, e.clientY - r.top); }}>
        {LANES.map((w, i) => <Cut key={i} name={w.a} h={w.h} className="wood" />).map((el, i) => <span key={i} className="woodpos" style={{ left: `${LANES[i].x}%`, top: `${LANES[i].y}%` }} aria-hidden>{el}</span>)}
        {camps.map((c, i) => <button key={c.id} className={save.camps.includes(c.id) ? "tentspot got" : "tentspot"} style={{ left: `${SPOTS[i][0]}%`, top: `${SPOTS[i][1]}%` }} onFocus={(e) => { const b = e.currentTarget; light(b.offsetLeft, b.offsetTop - 30); }} onClick={() => find(c.id)}><Cut name={c.art} h={70} /><span>{c.name}</span></button>)}
        <div className="shade" aria-hidden />
      </div>
      <div aria-live="polite" className="campnote">{p ? <div key={p.id}><ProjectBody p={p} stats={stats} /></div> : <p className="quiet">Personal repositories from github.com/TutlaMC. Forks are marked as forks.</p>}</div>
    </>
  );
}
