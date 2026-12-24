"use client";
import { useRef, useState } from "react";
import { inRegion } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, useSave } from "@/game/save";
import { Cut, ProjectBody } from "../bits";
import type { ToyProps } from "../Realm";

export default function Square({ stats }: ToyProps) {
  const homes = inRegion("square"), [at, setAt] = useState<string | null>(null), [state, setState] = useState<"shut" | "knock" | "open">("shut"), save = useSave(), timer = useRef(0), inside = useRef<HTMLDivElement>(null);
  const p = homes.find((h) => h.id === at);
  const knock = (id: string) => {
    clearTimeout(timer.current); setAt(id); setState("knock"); [0, 170, 340].forEach((t) => setTimeout(() => sound.play("thud"), t));
    timer.current = window.setTimeout(() => { setState("open"); sound.play("page"); collect("doors", id); collect("items", "r_key|Key to the city"); inside.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 700);
  };
  return (
    <>
      <p className="quiet">Pick a house and knock. {save.doors.length} of {homes.length} doors answered.</p>
      <div className="street" role="group" aria-label="Houses in the city">{homes.map((h) => <button key={h.id} className={`${h.status ?? ""}${at === h.id ? " at" : ""}`} aria-pressed={at === h.id} onClick={() => knock(h.id)}><Cut name={h.art} h={120} /><span>{h.name}</span>{save.doors.includes(h.id) && <small>Visited</small>}</button>)}</div>
      <div className={`doorway ${state}${p?.status === "ruin" ? " ruin" : ""}`} ref={inside}>
        <div className="threshold" aria-hidden>{p ? <Cut name={p.art} h={150} /> : null}<div className="door"><Cut name="r_door" h={250} /></div></div>
        <div className="inside" aria-live="polite">{p && state === "open" ? <div key={p.id}><ProjectBody p={p} stats={stats} /></div> : <p className="quiet">{state === "knock" ? "Footsteps on the stairs…" : "All the doors are shut. Somebody should do something about that."}</p>}</div>
      </div>
    </>
  );
}
