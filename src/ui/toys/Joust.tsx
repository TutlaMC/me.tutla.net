"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { inRegion, type Project } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, earn, finish, update } from "@/game/save";
import { Cut, ProjectBody, facing } from "../bits";
import { Shelf } from "./Shelf";
import type { ToyProps } from "../Realm";

const NAMES = ["miss", "a glancing blow", "a clean hit", "a shattered lance"];
export default function Joust({ stats, onProject }: ToyProps) {
  const knights = inRegion("modrinth").filter((p) => p.tilt), [me, setMe] = useState<Project>(knights[0]), [foe, setFoe] = useState<Project>(knights.find((k) => k.wing === "mod")!), [phase, setPhase] = useState<"camp" | "ready" | "charge" | "clash" | "over">("camp"), [score, setScore] = useState([0, 0]), [pass, setPass] = useState(1), [note, setNote] = useState("");
  const arena = useRef<HTMLDivElement>(null), aim = useRef(0.5), locked = useRef<number | null>(null), raf = useRef(0), auto = useRef(0); useEffect(() => () => { cancelAnimationFrame(raf.current); clearTimeout(auto.current); }, []);

  const charge = useCallback(() => {
    setPhase("charge"); setNote("Strike when the point crosses the gold."); locked.current = null; const t0 = performance.now(), L = 2700, speed = 3.1 + foe.tilt!.nerve * 0.34, off = Math.random() * 6; let hoof = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / L), e = t * t * (1.6 - 0.6 * t), el = arena.current; if (!el) return;
      if (locked.current === null) aim.current = 0.5 + 0.5 * Math.sin(off + ((now - t0) / 1000) * speed);
      const g = Math.sin(now / 62) * 7 * (t < 1 ? 1 : 0); el.style.setProperty("--p", e.toFixed(4)); el.style.setProperty("--g", `${g.toFixed(1)}px`); el.style.setProperty("--aim", aim.current.toFixed(3)); if (now > hoof) { sound.play("hoof"); hoof = now + 190 - t * 70; }
      if (t < 1) { raf.current = requestAnimationFrame(tick); return; }
      const acc = locked.current === null ? 0 : 1 - Math.abs(locked.current - 0.5) * 2, mine = acc > 0.84 ? 3 : acc > 0.58 ? 2 : acc > 0.28 ? 1 : 0, r = Math.random() * 0.75 + foe.tilt!.nerve * 0.035, his = r > 0.92 ? 3 : r > 0.62 ? 2 : r > 0.32 ? 1 : 0;
      sound.play(mine || his ? "crash" : "thud"); if (mine > 1) sound.play("cheer"); setPhase("clash");
      setScore((s) => [s[0] + mine, s[1] + his]); setNote(`You land ${NAMES[mine] === "miss" ? "nothing" : NAMES[mine]}. ${foe.name} lands ${NAMES[his] === "miss" ? "nothing" : NAMES[his]}.`);
    };
    raf.current = requestAnimationFrame(tick);
  }, [foe]);
  const strike = useCallback(() => { if (phase === "charge" && locked.current === null) { locked.current = aim.current; sound.play("click"); setNote("Lance set. Hold on."); } }, [phase]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.code === "Space" && phase === "charge") { e.preventDefault(); strike(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [phase, strike]);
  const next = () => {
    if (pass < 3) { setPass(pass + 1); arena.current?.style.setProperty("--p", "0"); charge(); return; }
    setPhase("over"); const [a, b] = score;
    if (a > b) { setNote(`${me.name} takes the day, ${a} to ${b}.`); earn(10 + foe.tilt!.nerve * 2); update((s) => ({ wins: s.wins + 1 })); collect("items", "r_helm|A dented tournament helm"); finish("lance"); sound.play("cheer"); }
    else { setNote(a === b ? `A draw at ${a} each. The crowd wants more.` : `${foe.name} wins, ${b} to ${a}. Your horse pretends not to know you.`); sound.play("lose"); }
  };
  const begin = () => { setScore([0, 0]); setPass(1); setPhase("ready"); arena.current?.style.setProperty("--p", "0"); setNote("Lower your lance."); arena.current?.scrollIntoView({ block: "center" }); sound.play("win"); auto.current = window.setTimeout(charge, 1000); };
  const Colours = ({ p }: { p: Project }) => <svg viewBox="0 0 40 48" className="pennon" aria-hidden><path d="M2 2H38V24C38 38 28 44 20 47C12 44 2 38 2 24Z" fill={p.tilt!.field} stroke="#1d1610" strokeWidth="2" /><path d="M20 9L25 20L36 21L27 28L30 39L20 32L10 39L13 28L4 21L15 20Z" fill={p.tilt!.charge} transform="translate(4 5) scale(.8)" /></svg>;
  return (
    <>
      <div className={`lists ${phase}`} ref={arena} onPointerDown={strike}>
        <div className="crowd" aria-hidden>{["p_lady", "p_king", "p_lute", "p_queen", "p_lord", "p_friar", "p_horn", "p_monk", "p_farmer", "p_fiddle"].map((c, i) => <i key={c} style={{ animationDelay: `${i * 0.13}s` }}><Cut name={c} h={78} /></i>)}</div>
        <div className="rail" aria-hidden />
        <div className="knight you" aria-hidden><Cut name="j_you" h={170} flip={facing("j_you") < 0} eager /><span className="lance" /><Colours p={me} /></div>
        <div className="knight them" aria-hidden><Cut name="j_foe" h={170} flip={facing("j_foe") > 0} eager /><span className="lance" /><Colours p={foe} /></div>
        <div className="gauge" aria-hidden><i /></div>
        <div className="tally2"><b>{score[0]}</b><span>{phase === "camp" ? "Three passes" : `Pass ${pass} of 3`}</span><b>{score[1]}</b></div>
      </div>
      <p className="call" role="status">{note || "Choose who rides for you, and who rides against you."}</p>
      <div className="links center">
        {phase === "charge" ? <button className="btn big" onPointerDown={strike} onClick={strike}>Strike<kbd style={{ width: "auto", margin: "0 0 0 .6rem" }}>Space</kbd></button> : phase === "clash" ? <button className="btn big" onClick={next}>{pass < 3 ? "Next pass" : "Hear the verdict"}</button> : phase === "ready" ? <button className="btn big" disabled>Ready…</button> : <button className="btn big" onClick={begin}>{phase === "over" ? "Ride again" : "Sound the horn"}</button>}
      </div>
      {(["plugin", "mod"] as const).map((w) => <section className={`rowside ${w}`} key={w}><h3>{w === "plugin" ? "Plugins Row" : "Mods Row"}</h3><p className="quiet">{w === "plugin" ? "Installed on a server. Players need nothing." : "Installed in your own game."}</p><div className="roster">{knights.filter((k) => k.wing === w).map((k) => <div key={k.id} className={`${me.id === k.id ? "mine" : ""} ${foe.id === k.id ? "theirs" : ""}`}><Colours p={k} /><div><b>{k.name}</b><small>&ldquo;{k.tilt!.motto}&rdquo; Nerve {k.tilt!.nerve}</small></div>
        <button className="btn small ghost" disabled={phase !== "camp" && phase !== "over"} aria-pressed={me.id === k.id} onClick={() => { if (foe.id === k.id) setFoe(me); setMe(k); sound.play("click"); }}>Ride as</button><button className="btn small ghost" disabled={phase !== "camp" && phase !== "over"} aria-pressed={foe.id === k.id} onClick={() => { if (me.id === k.id) setMe(foe); setFoe(k); sound.play("click"); }}>Face</button></div>)}</div></section>)}
      <Shelf title="The toolmakers" items={inRegion("modrinth").filter((p) => !p.wing)} stats={stats} onProject={onProject} />
      <section className="duo"><div><ProjectBody p={me} stats={stats} /></div><div><ProjectBody p={foe} stats={stats} /></div></section>
    </>
  );
}
