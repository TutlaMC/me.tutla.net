"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { PROJECTS, inRegion } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, finish } from "@/game/save";
import { Cut } from "../bits";
import { Shelf } from "./Shelf";
import type { ToyProps } from "../Realm";

const POSTS = ["tusk", "tuskcord", "assistant", "discordhub"].map((id) => PROJECTS.find((p) => p.id === id)!), GAPS = POSTS.length - 1;
const NOTES = ["Please water the horses before noon", "The new bot is online and very polite", "Do not press the red wax seal"];
/** What a tired messenger does to a word. */
const mangle = (w: string) => (w.length < 4 ? "mumble" : w[0] + [...w.slice(1, -1)].reverse().join("") + w[w.length - 1]);

export default function Relay({ stats, onProject }: ToyProps) {
  const [note, setNote] = useState(0), [words, setWords] = useState(NOTES[0].split(" ")), [leg, setLeg] = useState(-1), [call, setCall] = useState("Pick a message. Press when the messenger reaches the ring at each post."), [marks, setMarks] = useState<("clean" | "bad")[]>([]);
  const track = useRef<HTMLDivElement>(null), raf = useRef(0), pos = useRef(0), live = useRef({ leg: -1, bad: 0 });
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const place = (v: number) => { pos.current = v; track.current?.style.setProperty("--at", v.toFixed(4)); };

  const hand = useCallback((clean: boolean) => {
    const l = live.current, k = l.leg; if (k < 0) return; if (!clean) { l.bad++; setWords((w) => w.map((q, i) => (i === (k * 2 + 1) % w.length ? mangle(q) : q))); }
    setMarks((m) => [...m, clean ? "clean" : "bad"]); sound.play(clean ? "coin" : "thud");
    if (k + 1 < GAPS) { l.leg = k + 1; setLeg(k + 1); setCall(clean ? `Clean. ${POSTS[k + 1].name} has it, word for word.` : `Fumbled. ${POSTS[k + 1].name} heard most of it.`); return; }
    l.leg = -1; setLeg(-1); cancelAnimationFrame(raf.current); place(GAPS);
    if (l.bad) { setCall(`It arrived with ${l.bad === 1 ? "one word" : `${l.bad} words`} the worse for wear.`); sound.play("lose"); }
    else { setCall("It arrived exactly as it left. Nobody in the quarter can remember that happening before."); collect("items", "r_banner|A messenger's banner"); finish("relay"); sound.play("cheer"); }
  }, []);
  const start = () => {
    setWords(NOTES[note].split(" ")); setMarks([]); live.current = { leg: 0, bad: 0 }; setLeg(0); setCall("They are off."); place(0); let last = performance.now();
    const tick = (now: number) => { const l = live.current; if (l.leg < 0) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; place(pos.current + dt * (0.5 + l.leg * 0.17)); if (pos.current > l.leg + 1.13) hand(false); raf.current = requestAnimationFrame(tick); };
    cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(tick);
  };
  const press = useCallback(() => { const l = live.current; if (l.leg >= 0) hand(Math.abs(pos.current - (l.leg + 1)) < 0.13); }, [hand]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.code === "Space" && live.current.leg >= 0) { e.preventDefault(); press(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [press]);
  const running = leg >= 0;
  return (
    <>
      <div className="chips" role="group" aria-label="Message">{NOTES.map((n, i) => <button key={n} disabled={running} aria-pressed={note === i} onClick={() => { setNote(i); setWords(n.split(" ")); setMarks([]); }}>{n}</button>)}</div>
      <div className="relay" ref={track} style={{ ["--n" as string]: GAPS }}>
        <p className="speech">{words.join(" ")}</p>
        <div className="run">{POSTS.map((p, i) => <div key={p.id} className={`post ${marks[i - 1] ?? ""}${leg + 1 === i && running ? " next" : ""}`} style={{ left: `${(i / GAPS) * 100}%` }}><Cut name={p.art} h={86} eager /><i /><span>{p.name}</span></div>)}<div className={`runner${running ? " go" : ""}`} aria-hidden><Cut name="p_horn" h={74} eager /></div></div>
      </div>
      <p className="call" role="status">{call}</p>
      <div className="links center">{running ? <button className="btn big" onPointerDown={press} onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) press(); }}>Pass it on<kbd className="after">Space</kbd></button> : <button className="btn big" onClick={start}>{marks.length ? "Send it again" : "Send the messenger"}</button>}</div>
      <Shelf title="In this quarter" items={inRegion("discord")} stats={stats} onProject={onProject} />
      <p className="quiet">Tusk and TuskCord stand at the other end of the street, in the Tusan Quarter.</p>
    </>
  );
}
