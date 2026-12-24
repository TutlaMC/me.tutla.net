"use client";
import { useState } from "react";
import { CONTACT, EMAIL } from "@/data/realm";
import { sound } from "@/game/audio";
import { useSave } from "@/game/save";
import { Cut } from "../bits";

export default function Ravens() {
  const { arms } = useSave(), [subject, setSubject] = useState("A matter of some importance"), [text, setText] = useState(""), [fly, setFly] = useState(0);
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${text}\n\n${arms.name}`)}`;
  return (
    <div className="ravens">
      <section><h3>Roosts</h3><ul>{CONTACT.map((c) => <li key={c.name}><a href={c.url} {...(c.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Cut name="bird" h={46} /><span><b>{c.name}</b><small>{c.note}</small></span></a></li>)}</ul><p className="quiet">I go by TutlaMC, or @tutlamc, in most games and on most sites.</p></section>
      <section className="letter"><h3>Write a letter</h3>
        <label className="field">Concerning<input maxLength={90} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        <label className="field">Your words<textarea rows={6} maxLength={1200} value={text} onChange={(e) => setText(e.target.value)} placeholder="To the keeper of this realm," /></label>
        <a className="btn" href={href} onClick={() => { setFly((f) => f + 1); sound.play("magic"); }}>Seal it and send the raven</a><p className="quiet">This opens your own mail program. Nothing is sent from this page.</p>
        {fly > 0 && <div className="flight" key={fly} aria-hidden><Cut name="flyer" h={90} /></div>}
      </section>
    </div>
  );
}
