"use client";
import { useRef, useState } from "react";
import { inRegion } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, finish, useSave } from "@/game/save";
import { Cut, ProjectBody } from "../bits";
import type { ToyProps } from "../Realm";

const SPOTS = [[15, 28], [49, 24], [83, 30], [17, 57], [51, 54], [83, 62], [31, 88], [68, 90]];
const WOODS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 37.3 + 5) % 100, y: 12 + ((i * 53.7) % 86), a: `tree${1 + ((i * 5) % 12)}`, h: 54 + ((i * 17) % 34) }));
export default function OldTown({ stats }: ToyProps) {
  const camps = inRegion("oldtown"), field = useRef<HTMLDivElement>(null), save = useSave(), [at, setAt] = useState<string | null>(null), p = camps.find((c) => c.id === at), all = save.camps.length >= camps.length;
  const light = (x: number, y: number) => { field.current?.style.setProperty("--x", `${x}px`); field.current?.style.setProperty("--y", `${y}px`); };
  const find = (id: string) => { setAt(id); sound.play("page"); if (collect("camps", id) >= camps.length) finish("torch"); };
  return (
    <>
      <p>The lamps are out in the old lanes. Move your torch around and look for lived-in rooms. {save.camps.length} of {camps.length} found.</p>
      <div className={`dark${all ? " dawn" : ""}`} ref={field} onPointerMove={(e) => { const r = field.current!.getBoundingClientRect(); light(e.clientX - r.left, e.clientY - r.top); }} onPointerDown={(e) => { const r = field.current!.getBoundingClientRect(); light(e.clientX - r.left, e.clientY - r.top); }}>
        {WOODS.map((w, i) => <Cut key={i} name={w.a} h={w.h} className="wood" />).map((el, i) => <span key={i} className="woodpos" style={{ left: `${WOODS[i].x}%`, top: `${WOODS[i].y}%` }} aria-hidden>{el}</span>)}
        {camps.map((c, i) => <button key={c.id} className={save.camps.includes(c.id) ? "tentspot got" : "tentspot"} style={{ left: `${SPOTS[i][0]}%`, top: `${SPOTS[i][1]}%` }} onFocus={(e) => { const b = e.currentTarget; light(b.offsetLeft, b.offsetTop - 30); }} onClick={() => find(c.id)}><Cut name={c.art} h={70} /><span>{c.name}</span></button>)}
        <div className="shade" aria-hidden />
      </div>
      <div aria-live="polite" className="campnote">{p ? <div key={p.id}><ProjectBody p={p} stats={stats} /></div> : <p className="quiet">Personal repositories from github.com/TutlaMC. Forks are marked as forks.</p>}</div>
    </>
  );
}
