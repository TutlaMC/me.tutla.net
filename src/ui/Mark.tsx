"use client";
import { ACCOLADES, CONTACT, COURSES, CRAFTS, MUNS, SERVICE, SKILL_ROLL, regionOf, type Stats } from "@/data/realm";
import { storyArt } from "@/data/story";
import type { Mark } from "@/data/landmarks";
import { Cut } from "./bits";

const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
/** The card for a spot on the map that is not a project. The full entry is on it, not only a name. */
export function MarkBody({ m, stats, onOpen }: { m: Mark; stats: Stats; onOpen: (region: NonNullable<Mark["opens"]>) => void }) {
  const list = (items: string[]) => <ul className="facts">{items.map((s) => <li key={s}>{s}</li>)}</ul>;
  const inside = () => {
    switch (m.of) {
      case "craft": return <p>{CRAFTS[m.i].note}</p>;
      case "skills": return list(SKILL_ROLL[m.i].items);
      case "course": { const c = COURSES[m.i]; return <><p className="quiet">Taught by {c.by}</p><p>{c.desc}</p>{list(c.tools)}</>; }
      case "service": { const s = SERVICE[m.i]; return <><p>{s.desc}</p>{list([s.time, s.members ? `~${s.members.toLocaleString("en-GB")} members` : "", s.promoted ? `Promoted ${times(s.promoted)}` : "", s.now ? "Still serving" : ""].filter(Boolean))}</>; }
      case "time": return <p>{stats.story[m.i].desc}</p>;
      case "accolade": { const a = ACCOLADES[m.i]; return <><p className="value">{a.value(stats)}</p><p>{a.desc}</p>{a.source && <p className="quiet">Source: {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">{a.source}</a> : a.source}</p>}</>; }
      case "mun": { const q = MUNS[m.i]; return <><p>{q.committee}{q.portfolio ? `, as ${q.portfolio}` : ""}{q.role ? `, ${q.role}` : ""}.</p>{q.note && <p>{q.note}</p>}</>; }
      case "contact": { const c = CONTACT[m.i]; return <div className="links"><a className="btn" href={c.url} {...(c.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{c.name === "Email" ? "Write to me" : `Open ${c.name}`}</a></div>; }
      default: return <p>{m.note}</p>;
    }
  };
  const art = m.of === "time" ? storyArt(m.i, stats.story.length) : m.of === "accolade" ? ACCOLADES[m.i].art : m.of === "craft" ? CRAFTS[m.i].art : m.art;
  return <><Cut name={art} h={150} className="card-art" eager /><p className="kind">{m.of === "time" ? m.name : m.sub}</p><h3 className={m.of === "mun" ? "plain" : ""}>{m.of === "time" ? m.sub : m.name}</h3>{inside()}{m.opens && <div className="links"><button className="btn ghost" onClick={() => onOpen(m.opens!)}>Go into {regionOf(m.opens.region).name}</button></div>}</>;
}
