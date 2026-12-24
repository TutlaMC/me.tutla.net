"use client";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { CRAFTS, INTRO, NUMBERS, PROJECTS } from "@/data/realm";
import { sound } from "@/game/audio";
import { Cut } from "../bits";
import type { RoomProps } from "../halls";

const NARROW = "(max-width:760px)", onNarrow = (f: () => void) => { const m = matchMedia(NARROW); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };

export default function Book({ stats }: RoomProps) {
  // On a narrow screen the book lies open as one column, so no page is ever hidden there.
  const flat = useSyncExternalStore(onNarrow, () => matchMedia(NARROW).matches, () => false);
  const [turned, setTurned] = useState(0);
  const live = PROJECTS.filter((p) => !p.status).length;
  const pages: ReactNode[] = [
    <div key="0" className="cover"><Cut name="r_shield" h={120} /><h3>The Book of the Keeper</h3><p>Turn the page</p></div>,
    <><h3><span className="cap">I</span> am TutlaMC</h3><p>{INTRO.who}</p><Cut name="p_keeper" h={170} className="fig" /></>,
    <><h3>What I build</h3><p>{INTRO.what}</p><p>There are {live} working projects in this scroll, and a few archived ones.</p><Cut name="p_smith" h={120} className="fig" /></>,
    <><h3>By the numbers</h3><dl className="tally">{NUMBERS.map((q) => <div key={q.label}><dt>{q.value(stats)}</dt><dd>{q.label}</dd></div>)}</dl></>,
    <><h3>My trades</h3><ul className="crafts">{CRAFTS.map((c) => <li key={c.name}>{c.name}</li>)}</ul><a className="btn" href="#skills">See the skills</a></>,
    <><h3>Where to go next</h3><p><i>Imagine you're looking around a city.</i> This portfolio is meant to be a medieval themed city of my work. Everything is arranged via sites around the square, languages by the cathedral, mods in the Minecraft Quarter. </p><p>Well, thanks for bothering to look I suppose</p><p style={{ textAlign: "right" }}>- TutlaMC</p></>,
  ];
  const leaves = Math.ceil(pages.length / 2), go = (d: number) => { const n = Math.max(0, Math.min(leaves, turned + d)); if (n !== turned) { setTurned(n); sound.play("page"); } };
  return (
    <>
        <div className="book" style={{ ["--t" as string]: turned }} onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
          {Array.from({ length: leaves }, (_, i) => <div key={i} className={`leaf${i < turned ? " turned" : ""}`} style={{ zIndex: i < turned ? i + 1 : leaves - i }}>
            <div className="page front" inert={!flat && i !== turned} onClick={(e) => { if (!(e.target as HTMLElement).closest("button, a")) go(1); }}>{pages[i * 2]}</div><div className="page back" inert={!flat && i !== turned - 1} onClick={(e) => { if (!(e.target as HTMLElement).closest("button, a")) go(-1); }}>{pages[i * 2 + 1]}</div>
          </div>)}
        </div>
        <div className="links center"><button className="btn ghost small" onClick={() => go(-1)} disabled={!turned}>Page back</button><button className="btn small" onClick={() => go(1)} disabled={turned >= leaves}>Turn the page</button></div>
    </>
  );
}
