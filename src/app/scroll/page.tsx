import type { Metadata } from "next";
import Link from "next/link";
import { ACCOLADES, CONTACT, COURSES, CRAFTS, EMAIL, MUNS, PROJECTS, REGIONS, SERVICE, SKILL_ROLL, TIMELINE, type Project } from "@/data/realm";
import { getStats } from "@/lib/stats";
import "./scroll.css";

export const metadata: Metadata = { title: "The scroll", description: "The whole portfolio of TutlaMC on one page: Minecraft mods, programming languages, Discord tools, websites, accolades and contact.", alternates: { canonical: "/scroll" } };
const ORDER = ["scriptorium", "tourney", "city", "forge", "outlands"] as const;
const LABEL = { scriptorium: "Languages", tourney: "Minecraft mods and plugins", city: "Websites on tutla.net", forge: "Tools and systems", outlands: "Personal repositories" };

export default async function Scroll() {
  const stats = await getStats();
  const links = (p: Project) => ([[p.modrinth ? "Modrinth" : "Visit", p.url], ["Source", p.repo], ["Wiki", p.wiki]] as const).filter((l) => l[1]);
  return (
    <main className="scroll">
      <header>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/ui/keep.webp" alt="" width={200} height={200} />
        <div><h1>TutlaMC</h1><p className="lead">Founder, owner and lead developer of Tutla Studios. I make software for Minecraft, Linux, Discord and the web, and most of it is free.</p>
          <p className="links"><Link className="btn" href="/">Ride the map instead</Link><a className="btn ghost" href="https://github.com/TutlaMC">GitHub</a><a className="btn ghost" href={`mailto:${EMAIL}`}>Email</a></p></div>
      </header>
      <nav aria-label="Sections">{ORDER.map((r) => <a key={r} href={`#${r}`}>{LABEL[r]}</a>)}<a href="#accolades">Accolades</a><a href="#mun">Model UN</a><a href="#skills">Skills</a><a href="#service">Service</a><a href="#story">Story</a><a href="#contact">Contact</a></nav>
      {ORDER.map((r) => {
        const place = REGIONS.find((q) => q.id === r)!;
        return <section key={r} id={r}><h2>{LABEL[r]}</h2><p className="where">On the map: {place.name}</p><ul className="works">{PROJECTS.filter((p) => p.region === r).map((p) => (
          <li key={p.id}><h3>{p.name}{p.status && <small> {{ ruin: "offline", fork: "fork", retired: "retired" }[p.status]}</small>}</h3><p>{p.desc}</p><p className="meta">{[p.kind, p.modrinth && stats.modrinth[p.modrinth] ? `${stats.modrinth[p.modrinth].toLocaleString("en-GB")} downloads` : "", p.tech.join(", ")].filter(Boolean).join(" · ")}</p>{links(p).length > 0 && <p className="to">{links(p).map(([n, u]) => <a key={n} href={u}>{n}<span className="sr"> for {p.name}</span></a>)}</p>}</li>))}</ul></section>;
      })}
      <section id="accolades"><h2>Accolades</h2><ul className="works">{ACCOLADES.map((a) => <li key={a.id}><h3>{a.title}</h3><p className="value">{a.value(stats)}</p><p>{a.desc}</p>{a.source && <p className="meta">Source: {a.url ? <a href={a.url}>{a.source}</a> : a.source}</p>}</li>)}</ul></section>
      <section id="mun"><h2>Model UN</h2><ul className="works plain">{[...MUNS].sort((a, b) => b.year - a.year).map((m) => <li key={`${m.conference}${m.year}${m.committee}`}><h3>{m.conference} {m.year}</h3>{m.award && <p className="value">{m.award}</p>}<p>{[m.committee, m.portfolio, m.role].filter(Boolean).join(", ")}</p>{m.note && <p>{m.note}</p>}{m.url && <p className="to"><a href={m.url}>Read more</a></p>}</li>)}</ul></section>
      <section id="skills"><h2>Skills</h2><p className="lead">{CRAFTS.map((c) => c.name).join(". ")}.</p><dl className="skills">{SKILL_ROLL.map((g) => <div key={g.group}><dt>{g.group}</dt><dd>{g.items.join(", ")}</dd></div>)}</dl></section>
      <section id="courses"><h2>Courses</h2><ul className="works">{COURSES.map((c) => <li key={c.name}><h3>{c.name}</h3><p>{c.desc}</p><p className="meta">{c.by} · {c.tools.join(", ")}</p></li>)}</ul></section>
      <section id="service"><h2>Staff experience</h2><ul className="works">{SERVICE.map((v) => <li key={v.name}><h3>{v.name}{v.now && <small> current</small>}</h3><p><b>{v.role}.</b> {v.desc}</p><p className="meta">{[v.time, v.members && `~${v.members.toLocaleString("en-GB")} members`, v.promoted && `promoted ${v.promoted === 1 ? "once" : v.promoted === 2 ? "twice" : `${v.promoted} times`}`].filter(Boolean).join(" · ")}</p></li>)}</ul></section>
      <section id="story"><h2>The story so far</h2><ol className="story">{TIMELINE.map((t) => <li key={t.title}><b>{t.year}</b><div><h3>{t.title}</h3><p>{t.desc}</p></div></li>)}</ol></section>
      <section id="contact"><h2>Contact</h2><ul className="contact">{CONTACT.map((c) => <li key={c.name}><a href={c.url}>{c.name}</a> <span>{c.note}</span></li>)}</ul></section>
      <footer><p>Download counts come from Modrinth{stats.live ? " and refresh hourly" : ", saved on 24 December 2026"}. Art is from medieval manuscripts, see the <Link href="/credits">credits</Link>.</p></footer>
    </main>
  );
}
