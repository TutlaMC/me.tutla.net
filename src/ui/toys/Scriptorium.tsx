"use client";
import { useEffect, useRef, useState } from "react";
import { inRegion } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, finish } from "@/game/save";
import { ScriptError, SUMMONS, parse, run } from "@/game/script";
import { Cut } from "../bits";
import { Shelf } from "./Shelf";
import type { ToyProps } from "../Realm";

const SAMPLES: [string, string][] = [
  ["Greeting", `on event_message\n  if message is "hi"\n    bow\n    send "hello!"\n  else\n    send "Speak plainly, traveller."\n  end\nend`],
  ["A bad idea", `on event_message\n  send "I would not do this."\n  walk left\n  summon dragon\n  jump\n  send "I told you."\nend`],
  ["Round dance", `on event_message\n  loop 3 times\n    walk right\n    spin\n    walk left\n  end\n  send "You said: {message}"\nend`],
];
const BEAST: Record<string, string> = { dragon: "dragon", snail: "snail", rabbit: "rabbit", owl: "owl", fox: "fox", griffin: "griffin" };

export default function Scriptorium({ stats, onProject }: ToyProps) {
  const [src, setSrc] = useState(SAMPLES[0][1]), [msg, setMsg] = useState("hi"), [err, setErr] = useState<ScriptError | null>(null), [say, setSay] = useState(""), [x, setX] = useState(0), [move, setMove] = useState(""), [beast, setBeast] = useState(""), [busy, setBusy] = useState(false);
  const runId = useRef(0); useEffect(() => () => { runId.current = -1; }, []);
  const perform = async () => {
    const id = ++runId.current; setErr(null); setSay(""); setBeast(""); setX(0); setMove("");
    let acts; try { acts = run(parse(src), msg); } catch (e) { if (e instanceof ScriptError) { setErr(e); sound.play("thud"); return; } throw e; }
    setBusy(true); const rest = (ms: number) => new Promise((r) => setTimeout(r, ms)); let px = 0;
    if (!acts.length) setSay("(The scribe has nothing to do.)");
    for (const a of acts) {
      if (runId.current !== id) return;
      if (a.do === "say") { setSay(a.text); sound.play("page"); await rest(700 + a.text.length * 32); }
      else if (a.do === "walk") { px = Math.max(-3, Math.min(3, px + a.dir)); setX(px); setMove("walk"); sound.play("hoof"); await rest(520); }
      else if (a.do === "summon") { setBeast(a.what); sound.play("magic"); await rest(1100); }
      else { setMove(""); await rest(20); setMove(a.do); if (a.do === "jump") sound.play("thud"); await rest(620); }
      if (runId.current === id) setMove("");
    }
    if (runId.current !== id) return; setBusy(false); if (acts.length) { collect("items", "r_quill|A scribe's quill"); finish("ink"); }
  };
  return (
    <>
      <div className="scriptor">
        <div>
          <div className="chips">{SAMPLES.map(([n, s]) => <button key={n} onClick={() => { setSrc(s); setErr(null); }}>{n}</button>)}</div>
          <label className="field">Your script<textarea rows={10} spellCheck={false} maxLength={3000} value={src} onChange={(e) => setSrc(e.target.value)} aria-invalid={!!err} /></label>
          <div className="row"><label className="field">Message to send<input maxLength={60} value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void perform(); }} /></label><button className="btn" onClick={() => void perform()} disabled={busy}>{busy ? "Performing…" : "Perform it"}</button></div>
          <p role="alert" className="err">{err && `Line ${err.line}: ${err.message}`}</p>
        </div>
        <div className="stage" aria-live="polite">
          <div className={`actor ${move}`} style={{ left: `${50 + x * 11}%` }}>{say && <p className="speech" key={say}>{say}</p>}<Cut name="p_scribe" h={170} eager /></div>
          {beast && <div className="beast" key={beast}><Cut name={BEAST[beast]} h={130} eager /></div>}
        </div>
      </div>
      <p className="quiet">The scribe knows: send, walk left or right, bow, jump, spin, wait, loop, if and else, and summon ({SUMMONS.join(", ")}). This is a toy. The real language runs Discord bots and lives at <a href="https://tusk.tutla.net" target="_blank" rel="noopener noreferrer">tusk.tutla.net</a>.</p>
      <Shelf title="Languages kept here" items={inRegion("scriptorium")} stats={stats} onProject={onProject} />
    </>
  );
}
