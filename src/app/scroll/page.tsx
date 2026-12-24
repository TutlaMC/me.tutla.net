import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ART from "@/data/art.json";
import { ACCOLADES, CONTACT, COURSES, CRAFTS, EMAIL, INTRO, MUNS, NUMBERS, PROJECTS, REGIONS, SERVICE, SKILL_ROLL, type Project, type Stats } from "@/data/realm";
import { storyArt } from "@/data/story";
import { describe } from "@/data/words";
import { picUrl } from "@/data/pic";
import { getStats } from "@/lib/stats";
import { Directory } from "./Directory";
import "./scroll.css";

export const metadata: Metadata = { title: "The scroll", description: "TutlaMC on one page: skills, awards, Model UN, the best projects, staff experience, courses and contact. Founder of Tutla Studios.", alternates: { canonical: "/scroll" } };

const art = ART as unknown as Record<string, { w: number; h: number }>;
function Pic({ name, className, eager }: { name: string; className?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={picUrl(name)} alt="" width={art[name].w} height={art[name].h} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
/** A heading whose first letter is a real painted initial. Screen readers get the plain word. */
function Illuminated({ word, initial, children }: { word: string; initial: string; children?: ReactNode }) {
  return <header className="opening"><h2><span className="sr">{word}</span><span aria-hidden className="lettered"><Pic name={initial} /><span>{word.slice(1)}</span></span></h2>{children && <p>{children}</p>}</header>;
}
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const facts = (p: Project, s: Stats) => [p.kind, p.modrinth && s.modrinth[p.modrinth] ? `${s.modrinth[p.modrinth].toLocaleString("en-GB")} downloads` : "", p.tech.join(", ")].filter(Boolean).join(" · ");
function To({ p, btn }: { p: Project; btn?: boolean }) {
  const l = ([[p.modrinth ? "Modrinth" : "Visit", p.url], ["Source", p.repo], ["Wiki", p.wiki]] as const).filter((q) => q[1]);
  return l.length ? <p className={btn ? "links" : "to"}>{l.map(([n, u], i) => <a key={n} href={u} className={btn ? `btn${i ? " ghost" : ""}` : undefined}>{n}<span className="sr"> for {p.name}</span></a>)}</p> : null;
}
/** Won against other people, so it goes in front. The rest of the list follows. */
const WON = ["coding", "iimun", "olympiad", "typing"];

const BEST = ["manhunt", "tusk", "riddance", "medieval", "tuskcord"];

export default async function Scroll() {
  const stats = await getStats(), won = WON.map((id) => ACCOLADES.find((a) => a.id === id)!), rest = ACCOLADES.filter((a) => !WON.includes(a.id));
  const best = BEST.map((id) => PROJECTS.find((p) => p.id === id)!), wards = REGIONS.filter((r) => r.city), others = (id: string) => PROJECTS.filter((p) => p.region === id && !BEST.includes(p.id));
  return (
    <main className="scroll">
      <div className="vine left" aria-hidden /><div className="vine right" aria-hidden />
      <header className="hero">
        <div className="frame"><div className="hero-in">
          <Pic name="p_keeper" className="portrait" eager />
          <div className="who"><p className="over">Founder and lead developer, Tutla Studios</p><h1>TutlaMC</h1><p className="lead">{INTRO.who}</p>
            <p className="links"><a className="btn big" href={`mailto:${EMAIL}`}>Write to me</a><Link className="btn big ghost" href="/">Ride through the city</Link></p></div>
        </div>
        <dl className="numbers">{NUMBERS.map((q) => <div key={q.label}><dt>{q.label}</dt><dd>{q.value(stats)}</dd></div>)}</dl></div>
        <div className="skyline" aria-hidden>{["c_blue2", "cat1", "c_green2", "cathedral", "c_red1", "tower1", "city", "c_gold2", "house7", "c_tall1", "playhouse", "c_red3", "bluehall", "c_rose1", "tower3", "her1"].map((n) => <Pic key={n} name={n} eager />)}</div>
      </header>
      <nav aria-label="Sections"><a href="#skills">Skills</a><a href="#accolades">Accolades</a><a href="#work">Best work</a><a href="#service">Experience</a><a href="#courses">Courses</a><a href="#projects">All projects</a><a href="#story">Story</a><a href="#contact">Contact</a></nav>

      <section id="skills" className="leaf-skills"><div className="wrap">
        <Illuminated word="Skills" initial="i_s">{INTRO.what}</Illuminated>
        <ul className="roundels">{CRAFTS.map((c) => <li key={c.name}><span className="roundel"><Pic name={c.art} /></span><h3>{c.name}</h3><p>{c.note}</p></li>)}</ul>
        <dl className="roll">{SKILL_ROLL.map((g) => <div key={g.group}><dt>{g.group}</dt><dd><ul>{g.items.map((s) => <li key={s}>{s}</li>)}</ul></dd></div>)}</dl>
      </div></section>

      <section id="accolades" className="leaf-accolades"><div className="wrap">
        <Illuminated word="Accolades" initial="i_a" />
        <ul className="banners">{won.map((a) => <li key={a.id}><Pic name={a.art} /><p className="value">{a.value(stats)}</p><p>{a.desc}</p></li>)}</ul>
        <ul className="medals">{rest.map((a) => <li key={a.id}><Pic name={a.art} /><div><h3>{a.value(stats)}</h3><p>{a.desc}</p>{a.source && <p className="meta">Source: {a.url ? <a href={a.url}>{a.source}</a> : a.source}</p>}</div></li>)}</ul>
        <div className="mun" id="mun"><h3>Model United Nations</h3><ul>{[...MUNS].sort((a, b) => b.year - a.year).map((m) => <li key={`${m.conference}${m.year}${m.committee}`}><span className="placard">{m.short ?? m.committee}</span><div><b>{m.conference} {m.year}</b>{m.award && <span className="value">{m.award}</span>}<p>{[m.committee, m.portfolio, m.role].filter(Boolean).join(", ")}</p>{m.note && <p>{m.note}</p>}{m.url && <a href={m.url}>Read more</a>}</div></li>)}</ul></div>
      </div></section>

      <section id="work" className="leaf-work"><div className="wrap">
        <Illuminated word="Finest work" initial="i_f" />
        {best.map((p, i) => <article key={p.id} className={i % 2 ? "spread flip" : "spread"}><div className={`plate f${i % 4}`}><Pic name={p.art} /></div><div><h3>{p.name}</h3><p className="claim">{p.featured}</p><p>{describe(p, stats)}</p><p className="meta">{facts(p, stats)}</p><To p={p} btn /></div></article>)}
      </div></section>

      <section id="service" className="leaf-service"><div className="wrap">
        <Illuminated word="Experience" initial="i_e">Communities I have helped to run, as staff or as a developer.</Illuminated>
        <ul className="ledger">{SERVICE.map((v, i) => <li key={v.name}><Pic name={`s${(i % 8) + 1}`} /><div><h3>{v.name}{v.now && <em>current</em>}</h3><p><b>{v.role}.</b> {v.desc}</p></div><p className="meta">{[v.time, v.members && `~${v.members.toLocaleString("en-GB")} members`, v.promoted && `promoted ${times(v.promoted)}`].filter(Boolean).map((q) => <span key={q as string}>{q}</span>)}</p></li>)}</ul>
      </div></section>

      <section id="courses" className="leaf-courses"><div className="wrap">
        <Illuminated word="Learning" initial="i_l" />
        <div className="pages">{COURSES.map((c) => <article key={c.name}><Pic name={c.art} /><h3>{c.name}</h3><p className="meta">Taught by {c.by}</p><p>{c.desc}</p><p className="meta">{c.tools.join(", ")}</p></article>)}</div>
      </div></section>

      <section id="projects" className="leaf-projects"><div className="wrap">
        <Illuminated word="Directory of works" initial="i_d">Everything else, by the quarter of the city it stands in. The five above are not repeated here.</Illuminated>
        <Directory groups={wards.filter((r) => others(r.id).length).map((r) => { const mine = others(r.id); return { id: r.id, name: r.kind, count: mine.length, body: <><header><Pic name={r.art} /><h3>{r.name}</h3></header><ul>{mine.map((p) => <li key={p.id}><h4>{p.name}{p.status && <small>{{ ruin: "offline", fork: "fork", retired: "retired" }[p.status]}</small>}</h4><p>{describe(p, stats)}</p><p className="meta">{facts(p, stats)}</p><To p={p} /></li>)}</ul></> }; })} />
      </div></section>

      <section id="story" className="leaf-story"><div className="wrap">
        <Illuminated word="The story so far" initial="i_t" />
        <ol className="frieze">{stats.story.map((t, i, l) => <li key={i}><p className="year">{t.year}</p><Pic name={storyArt(i, l.length)} /><h3>{t.title}</h3><p>{t.desc}</p></li>)}</ol>
      </div></section>

      <section id="contact" className="leaf-contact"><div className="wrap">
        <Illuminated word="Post a letter" initial="i_p" />
        <ul>{CONTACT.map((c) => <li key={c.name}><a href={c.url}><Pic name="bird" /><span><b>{c.name}</b><small>{c.note}</small></span></a></li>)}</ul>
        <footer><Pic name="o_flourish" /><p>Download counts come from Modrinth{stats.live ? " and refresh hourly" : ", saved on 24 December 2026"}. The story comes from <a href="https://tutla.net/about">tutla.net</a>. The art is from medieval manuscripts, see the <Link href="/credits">credits</Link>.</p></footer>
      </div></section>
    </main>
  );
}
