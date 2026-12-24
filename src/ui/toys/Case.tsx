"use client";
import { useState } from "react";
import { inRegion } from "@/data/realm";
import { sound } from "@/game/audio";
import { collect, finish } from "@/game/save";
import { Cut, ProjectBody } from "../bits";
import type { ToyProps } from "../Realm";

const CLUES = [
  { id: "rope", art: "r_banner", name: "The bell rope", text: "Cut with one stroke. The slope of it is the work of a left hand." },
  { id: "floor", art: "r_door", name: "The dusty stairs", text: "One set of prints, up and down. Nailed boots, heavy ones." },
  { id: "lock", art: "r_key", name: "The door lock", text: "Not forced. Whoever came in had a key, or could ask for one without anybody wondering." },
  { id: "tray", art: "r_barrel", name: "The bakery next door", text: "Bread went into the oven at eleven and came out at one. Somebody stood over it the whole time." },
];
const PEOPLE = [
  { id: "baker", art: "p_farmer", name: "The baker", text: "Left-handed. Wears nailed boots against the oven slops. Was baking that night.", no: "Two hours beside an oven is a dull alibi, but it is a good one. The bread proves it." },
  { id: "friar", art: "p_friar", name: "The friar", text: "Right-handed. Goes barefoot in all weathers. Keeps a key for the choir robes.", no: "The friar has a key, but no boots, and holds a knife in the other hand." },
  { id: "guard", art: "p_guard", name: "The night guard", text: "Left-handed. Issued with nailed boots and every key in the quarter. Sleeps next to the playhouse.", no: "" },
  { id: "lute", art: "p_lute", name: "The lute player", text: "Left-handed. Soft shoes, for dancing. Borrowed a key last week and gave it back late.", no: "Soft shoes do not leave nail marks. The lute player is guilty only of the late key." },
];

export default function Case({ stats }: ToyProps) {
  const [seen, setSeen] = useState<string[]>([]), [at, setAt] = useState<string | null>(null), [said, setSaid] = useState<string | null>(null), clue = CLUES.find((c) => c.id === at), who = PEOPLE.find((p) => p.id === said), solved = said === "guard", ready = seen.length === CLUES.length;
  const look = (id: string) => { setAt(id); sound.play("page"); setSeen((s) => (s.includes(id) ? s : [...s, id])); };
  const accuse = (id: string) => { setSaid(id); if (id === "guard") { collect("items", "r_wheel|A ticket to the playhouse"); finish("case"); sound.play("cheer"); } else sound.play("lose"); };
  return (
    <>
      <div className="case">
        <div><h3>The Missing Bell</h3><p>The playhouse bell rang at eleven and was gone by midnight. No bell, no play. Look at all four clues, then name the thief.</p>
          <div className="evidence">{CLUES.map((c) => <button key={c.id} aria-pressed={at === c.id} className={seen.includes(c.id) ? "seen" : ""} onClick={() => look(c.id)}><Cut name={c.art} h={64} /><b>{c.name}</b></button>)}</div>
          <p className="finding" aria-live="polite">{clue ? clue.text : "Nothing looked at yet."}</p></div>
        <div><h3>Who took it?</h3><ul className="people">{PEOPLE.map((p) => <li key={p.id} className={said === p.id ? (solved ? "right" : "wrong") : ""}><Cut name={p.art} h={92} /><div><b>{p.name}</b><p>{p.text}</p><button className="btn small ghost" disabled={!ready || solved} onClick={() => accuse(p.id)}>Accuse</button></div></li>)}</ul></div>
      </div>
      <p className="call" role="status">{solved ? "The night guard confesses at once. The bell rang every hour, right above the bed, for eleven years. It is under the blankets." : who ? who.no : ready ? "You have seen everything there is. Name somebody." : `${seen.length} of ${CLUES.length} clues seen.`}</p>
      {inRegion("games").map((p) => <section key={p.id} className="benches one"><article><div className="kiln" aria-hidden><Cut name={p.art} h={170} /></div><div><ProjectBody p={p} stats={stats} /><p className="quiet">The real cases are harder, and there is a new one every day.</p></div></article></section>)}
    </>
  );
}
