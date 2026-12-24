"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { COURSES, CRAFTS, PROJECTS, SERVICE, SKILL_ROLL, TIMELINE } from "@/data/realm";
import { sound } from "@/game/audio";
import { Cut } from "../bits";
import type { ToyProps } from "../Realm";

const VIEWS = [["book", "The book"], ["tapestry", "The tapestry"], ["skills", "Skills and study"], ["service", "Years of service"]] as const;
type View = (typeof VIEWS)[number][0];

export default function Keep({ stats }: ToyProps) {
  const [turned, setTurned] = useState(0), [view, setView] = useState<View>("book");
  const show = (v: View) => { setView(v); sound.play("page"); };
  const live = PROJECTS.filter((p) => !p.status).length;
  const pages: ReactNode[] = [
    <div key="0" className="cover"><Cut name="r_shield" h={120} /><h3>The Book of the Keeper</h3><p>Turn the page</p></div>,
    <><h3><span className="cap">I</span> am TutlaMC</h3><p>I founded Tutla Studios and I am its owner and lead developer. We make software for Minecraft, Linux, Discord and the web, and most of it is free.</p><Cut name="p_keeper" h={170} className="fig" /></>,
    <><h3>What I build</h3><p>Minecraft mods and plugins in Java. Discord bots in Python. Websites in TypeScript. And, when an ordinary language will not do, a new language.</p><p>There are {live} working projects on this map, and a few honest ruins.</p><Cut name="p_smith" h={120} className="fig" /></>,
    <><h3>By the numbers</h3><dl className="tally"><dt>{stats.total.toLocaleString("en-GB")}</dt><dd>Modrinth downloads</dd><dt>9,094</dt><dd>medieval cutouts, given away</dd><dt>2</dt><dd>scripting languages</dd><dt>1</dt><dd>operating system, not finished yet</dd></dl></>,
    <><h3>My trades</h3><ul className="crafts">{CRAFTS.map((c) => <li key={c.name}>{c.name}</li>)}</ul><button className="btn" onClick={() => show("skills")}>See every skill</button></>,
    <><h3>Where to go next</h3><p>The languages are in the northern woods. The mods hold court at the tournament. The websites live in the city by the sea.</p><p>The tapestry tells how it all came about.</p><button className="btn" onClick={() => show("tapestry")}>See the tapestry</button></>,
  ];
  const leaves = Math.ceil(pages.length / 2), go = (d: number) => { const n = Math.max(0, Math.min(leaves, turned + d)); if (n !== turned) { setTurned(n); sound.play("page"); } };
  return (
    <>
      <div className="chips">{VIEWS.map(([v, l]) => <button key={v} aria-pressed={view === v} onClick={() => show(v)}>{l}</button>)}</div>
      {view === "tapestry" ? <Tapestry /> : view === "skills" ? <Skills /> : view === "service" ? <Service /> : <>
        <div className="book" style={{ ["--t" as string]: turned }} onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
          {Array.from({ length: leaves }, (_, i) => <div key={i} className={`leaf${i < turned ? " turned" : ""}`} style={{ zIndex: i < turned ? i + 1 : leaves - i }}>
            <div className="page front" inert={i !== turned} onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) go(1); }}>{pages[i * 2]}</div><div className="page back" inert={i !== turned - 1} onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) go(-1); }}>{pages[i * 2 + 1]}</div>
          </div>)}
        </div>
        <div className="links center"><button className="btn ghost small" onClick={() => go(-1)} disabled={!turned}>Page back</button><button className="btn small" onClick={() => go(1)} disabled={turned >= leaves}>Turn the page</button></div>
      </>}
    </>
  );
}

function Tapestry() {
  const ref = useRef<HTMLDivElement>(null), drag = useRef({ on: false, x: 0, v: 0 });
  useEffect(() => {
    const el = ref.current!; const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; e.preventDefault(); } }; el.addEventListener("wheel", wheel, { passive: false });
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)), { root: el, threshold: 0.35 }); el.querySelectorAll("li").forEach((l) => io.observe(l));
    return () => { el.removeEventListener("wheel", wheel); io.disconnect(); };
  }, []);
  return (
    <div className="tapestry" ref={ref} tabIndex={0} role="region" aria-label="Timeline, scroll sideways" onPointerDown={(e) => { if (e.pointerType === "mouse") drag.current = { on: true, x: e.clientX, v: 0 }; }} onPointerMove={(e) => { const d = drag.current; if (d.on) { ref.current!.scrollLeft -= e.clientX - d.x; d.x = e.clientX; } }} onPointerUp={() => (drag.current.on = false)} onPointerLeave={() => (drag.current.on = false)}>
      <ol>{TIMELINE.map((t, i) => <li key={t.title} className={i % 2 ? "in low" : "in"}><p className="year">{t.year}</p><Cut name={t.art} h={150} /><div><h3>{t.title}</h3><p>{t.desc}</p></div></li>)}</ol>
    </div>
  );
}

function Skills() {
  return (
    <>
      <ul className="craftwall">{CRAFTS.map((c, i) => <li key={c.name} style={{ ["--i" as string]: i }}><Cut name={c.art} h={92} /><b>{c.name}</b><small>{c.note}</small></li>)}</ul>
      <section className="shelf"><h3>Everything on the racks</h3><dl className="racks">{SKILL_ROLL.map((g) => <div key={g.group}><dt>{g.group}</dt><dd>{g.items.map((s) => <span key={s}>{s}</span>)}</dd></div>)}</dl><p className="quiet">At the Forge you can strike two of them together and see what they made.</p></section>
      <section className="shelf"><h3>Schooling</h3><div className="courses">{COURSES.map((c) => <article key={c.name}><Cut name={c.art} h={80} /><div><h4>{c.name}</h4><p className="quiet">Taught by {c.by}</p><p>{c.desc}</p><p className="quiet">{c.tools.join(", ")}</p></div></article>)}</div></section>
    </>
  );
}

const ORDERS = [["members", "Largest"], ["months", "Longest"], ["promoted", "Most promoted"]] as const;
function Service() {
  const [by, setBy] = useState<(typeof ORDERS)[number][0]>("members");
  const list = [...SERVICE].sort((a, b) => (b[by] ?? 0) - (a[by] ?? 0));
  return (
    <>
      <p className="serve">Communities I have helped to run. Sort them, and the longest banner leads.</p>
      <div className="chips" role="group" aria-label="Sort by">{ORDERS.map(([k, l]) => <button key={k} aria-pressed={by === k} onClick={() => { setBy(k); sound.play("click"); }}>{l}</button>)}</div>
      <ol className="service">{list.map((s, i) => {
        // Banner length follows the chosen order. Members span five orders of magnitude, so that one is logarithmic.
        const v = s[by] ?? 0, top = list[0][by] ?? 1, w = by === "members" ? Math.log10(v + 1) / Math.log10(top + 1) : v / top;
        return <li key={`${by}-${s.name}`} style={{ ["--i" as string]: i, ["--w" as string]: w }}><div className="strip" aria-hidden /><div><h3>{s.name}{s.now && <em>Still serving</em>}</h3><p><b>{s.role}.</b> {s.desc}</p></div>
          <dl><div><dt>Served</dt><dd>{s.time}</dd></div>{s.members && <div><dt>Members</dt><dd>~{s.members.toLocaleString("en-GB")}</dd></div>}{s.promoted && <div><dt>Promoted</dt><dd>{s.promoted === 1 ? "once" : s.promoted === 2 ? "twice" : `${s.promoted} times`}</dd></div>}</dl></li>; })}</ol>
    </>
  );
}
