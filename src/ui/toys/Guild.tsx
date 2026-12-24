"use client";
import { useRef, useState } from "react";
import { COURSES, CRAFTS, PROJECTS, SKILLS, SKILL_ROLL } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, useSave } from "@/game/save";
import { Cut } from "../bits";
import { Shelf } from "./Shelf";
import type { ToyProps } from "../Realm";

const shared = (a: string, b: string) => PROJECTS.filter((p) => p.tech.includes(a) && p.tech.includes(b));
const VIEWS = [["skills", "Skills"], ["courses", "Courses"], ["anvil", "The anvil"]] as const;
export default function Guild(props: ToyProps) {
  const [view, setView] = useState<string>(props.view || "skills");
  return (
    <>
      <div className="chips">{VIEWS.map(([v, l]) => <button key={v} aria-pressed={view === v} onClick={() => { setView(v); sound.play("page"); }}>{l}</button>)}</div>
      {view === "anvil" ? <Anvil {...props} /> : view === "courses" ? <Courses /> : <Skills onAnvil={() => { setView("anvil"); sound.play("hammer"); }} />}
    </>
  );
}

function Skills({ onAnvil }: { onAnvil: () => void }) {
  return (
    <>
      <ul className="craftwall">{CRAFTS.map((c, i) => <li key={c.name} style={{ ["--i" as string]: i }}><Cut name={c.art} h={92} /><b>{c.name}</b><small>{c.note}</small></li>)}</ul>
      <section className="shelf"><h3>Everything on the racks</h3><dl className="racks">{SKILL_ROLL.map((g) => <div key={g.group}><dt>{g.group}</dt><dd>{g.items.map((s) => <span key={s}>{s}</span>)}</dd></div>)}</dl><div className="links"><button className="btn" onClick={onAnvil}>Strike two together at the anvil</button></div></section>
    </>
  );
}
function Courses() {
  return <div className="courses">{COURSES.map((c) => <article key={c.name}><Cut name={c.art} h={80} /><div><h4>{c.name}</h4><p className="quiet">Taught by {c.by}</p><p>{c.desc}</p><p className="quiet">{c.tools.join(", ")}</p></div></article>)}</div>;
}

function Anvil({ stats, onProject, onLight }: ToyProps) {
  const [on, setOn] = useState<string[]>([]), [heat, setHeat] = useState(0), [sparks, setSparks] = useState<{ k: number; a: number; d: number }[]>([]), save = useSave(), anvil = useRef<HTMLDivElement>(null), [drag, setDrag] = useState<{ n: string; x: number; y: number } | null>(null), start = useRef({ x: 0, y: 0 });
  const done = on.length === 2 && heat >= 3, made = done ? shared(on[0], on[1]) : [];
  const put = (n: string) => { sound.play("click"); setHeat(0); setOn((o) => (o.includes(n) ? o.filter((q) => q !== n) : [...o, n].slice(-2))); };
  const hit = () => {
    if (on.length < 2 || done) return; sound.play("hammer"); setSparks(Array.from({ length: 16 }, (_, i) => ({ k: Date.now() + i, a: -160 + Math.random() * 140, d: 60 + Math.random() * 120 }))); const h = heat + 1; setHeat(h);
    if (h === 3) { if (shared(on[0], on[1]).length) { collect("pairs", [...on].sort().join("+")); collect("items", "r_hammer|A smith's hammer"); setTimeout(() => sound.play("win"), 250); } else setTimeout(() => sound.play("thud"), 250); }
  };
  return (
    <>
      <p className="serve">Lay two skills on the anvil and strike three times. If they were ever forged together, the work appears. Pairs that hold: {save.pairs.length}.</p>
      <div className="forge">
        <div className="ores">{["Languages", "Frameworks", "Ground worked"].map((g) => <fieldset key={g}><legend>{g}</legend><div className="chips">{SKILLS.filter((s) => s.group === g).map(({ name: n }) => {
          const cold = on.length === 1 && on[0] !== n && !shared(on[0], n).length;
          return <button key={n} className={cold ? "cold" : ""} aria-pressed={on.includes(n)} style={{ touchAction: "none" }}
            onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (e.buttons && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) setDrag({ n, x: e.clientX, y: e.clientY }); }}
            onPointerUp={(e) => { if (!drag) return; const r = anvil.current!.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && !on.includes(n)) put(n); setTimeout(() => setDrag(null), 0); }} onPointerCancel={() => setDrag(null)} onClick={() => { if (!drag) put(n); }}>{n}</button>; })}</div></fieldset>)}</div>
        <div className="anvil" ref={anvil} data-heat={heat}>
          <div className="metal">{on.length ? on.map((n) => <b key={n}>{n}</b>) : <span>Drop two skills here</span>}</div>
          <svg viewBox="0 0 200 96" aria-hidden><path d="M8 14H168C176 14 188 18 196 26C180 40 152 42 136 44V58C144 66 156 72 164 88H36C44 72 56 66 64 58V44C40 42 16 34 8 14Z" fill="#2b2826" stroke="#0d0a08" strokeWidth="3" /></svg>
          <div className={`hammer h${heat}`} key={heat} aria-hidden><Cut name="r_hammer" h={62} /></div>
          {sparks.map((s) => <i key={s.k} className="spark" style={{ ["--a" as string]: `${s.a}deg`, ["--d" as string]: `${s.d}px` }} />)}
          <button className="btn" onClick={hit} disabled={on.length < 2 || done}>{done ? "Struck" : `Strike${heat ? `, ${3 - heat} more` : ""}`}</button>
        </div>
      </div>
      <div aria-live="polite">{done && (made.length ? <><div className="links center"><button className="btn" onClick={() => onLight(made.map((p) => p.id))}>Light them up in the city</button></div><Shelf title={`${on[0]} and ${on[1]} made ${made.length === 1 ? "this" : `these ${made.length}`}`} items={made} stats={stats} onProject={onProject} /></> : <p className="call">Cold iron. {on[0]} and {on[1]} have not shared a project yet. Pale names will not bond with the first skill you pick.</p>)}</div>
      {drag && <b className="ghosted" style={{ transform: `translate(${drag.x}px,${drag.y}px) translate(-50%,-120%)` }}>{drag.n}</b>}
    </>
  );
}
