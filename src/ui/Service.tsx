"use client";
import { useState } from "react";
import { SERVICE } from "@/data/realm";
import { sound } from "@/game/audio";

const ORDERS = [["members", "Largest"], ["months", "Longest"], ["promoted", "Most promoted"]] as const;
export function Service() {
  const [by, setBy] = useState<(typeof ORDERS)[number][0]>("members");
  const list = [...SERVICE].sort((a, b) => (b[by] ?? 0) - (a[by] ?? 0));
  return (
    <>
      <div className="chips" role="group" aria-label="Sort by">{ORDERS.map(([k, l]) => <button key={k} aria-pressed={by === k} onClick={() => { setBy(k); sound.play("click"); }}>{l}</button>)}</div>
      <ol className="service">{list.map((s, i) => {
        // Banner length follows the chosen order. Members span five orders of magnitude, so that one is logarithmic.
        const v = s[by] ?? 0, top = list[0][by] ?? 1, w = by === "members" ? Math.log10(v + 1) / Math.log10(top + 1) : v / top;
        return <li key={`${by}-${s.name}`} style={{ ["--i" as string]: i, ["--w" as string]: w }}><div className="strip" aria-hidden /><div><h3>{s.name}{s.now && <em>Still serving</em>}</h3><p><b>{s.role}.</b> {s.desc}</p></div>
          <dl><div><dt>Served</dt><dd>{s.time}</dd></div>{s.members && <div><dt>Members</dt><dd>~{s.members.toLocaleString("en-GB")}</dd></div>}{s.promoted && <div><dt>Promoted</dt><dd>{s.promoted === 1 ? "once" : s.promoted === 2 ? "twice" : `${s.promoted} times`}</dd></div>}</dl></li>; })}</ol>
    </>
  );
}
