import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ART from "@/data/art.json";
import { ACCOLADES, CONTACT, COURSES, CRAFTS, EMAIL, INTRO, MUNS, NUMBERS, PROJECTS, REGIONS, SKILL_ROLL, inRegion, type Project, type Stats } from "@/data/realm";
import { describe } from "@/data/words";
import { picUrl } from "@/data/pic";
import { getStats } from "@/lib/stats";
import { Directory } from "@/ui/Directory";
import { Service } from "@/ui/Service";
import { Story } from "@/ui/Story";
import { Bar, Creature, Halls, Room } from "@/ui/halls";
import "./scroll.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const art = ART as unknown as Record<string, { w: number; h: number }>;
function Pic({ name, className, eager }: { name: string; className?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={picUrl(name)} alt="" width={art[name].w} height={art[name].h} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
/** A heading whose first letter is a real painted initial. Screen readers get the plain word. */
function Illuminated({ word, initial, children }: { word: string; initial: string; children?: ReactNode }) {
  return <header className="opening"><h2><span className="sr">{word}</span><span aria-hidden className="lettered"><Pic name={initial} /><span>{word.slice(1)}</span></span></h2>{children && <p>{children}</p>}</header>;
}
const facts = (p: Project, s: Stats) => [p.kind, p.modrinth && s.modrinth[p.modrinth] ? `${s.modrinth[p.modrinth].toLocaleString("en-GB")} downloads` : "", p.tech.join(", ")].filter(Boolean).join(" · ");
function To({ p, btn }: { p: Project; btn?: boolean }) {
  const l = ([[p.modrinth ? "Modrinth" : "Visit", p.url], ["Source", p.repo], ["Wiki", p.wiki]] as const).filter((q) => q[1]);
  return l.length ? <p className={btn ? "links" : "to"}>{l.map(([n, u], i) => <a key={n} href={u} className={btn ? `btn${i ? " ghost" : ""}` : undefined}>{n}<span className="sr"> for {p.name}</span></a>)}</p> : null;
}
/** Won against other people, so it goes in front. The rest of the list follows. */
const WON = ["coding", "iimun", "olympiad", "typing"];

/** One spread each. Projects in the same row share a spread. */
const BEST = [["manhunt"], ["ctml", "tums"], ["riddance"], ["assistant"], ["tuskcord"]];

export default async function Scroll() {
  const stats = await getStats(), won = WON.map((id) => ACCOLADES.find((a) => a.id === id)!), rest = ACCOLADES.filter((a) => !WON.includes(a.id));
  const best = BEST.map((ids) => ids.map((id) => PROJECTS.find((p) => p.id === id)!)), wards = REGIONS.filter((r) => r.ward), others = (id: string) => PROJECTS.filter((p) => p.region === id && !BEST.flat().includes(p.id));
  return (
    <Halls stats={stats}><main className="scroll">
      <div className="vine left" aria-hidden /><div className="vine right" aria-hidden />
      <header className="hero">
        <div className="frame"><Room id="keep"><div className="hero-in">
          <Pic name="p_keeper" className="portrait" eager />
          <div className="who"><p className="over">Your local indie developer</p><h1>TutlaMC</h1><p className="lead">{INTRO.who}</p>
            <div className="actions"><a className="btn big" href={`mailto:${EMAIL}`}>Write to me</a><Bar id="keep" /></div></div>
        </div>
        <dl className="numbers">{NUMBERS.map((q) => <div key={q.label}><dt>{q.label}</dt><dd>{q.value(stats)}</dd></div>)}</dl></Room></div>
        <div className="skyline" aria-hidden>{["c_blue2", "cat1", "c_green2", "cathedral", "c_red1", "tower1", "city", "c_gold2", "house7", "c_tall1", "playhouse", "c_red3", "bluehall", "c_rose1", "tower3", "her1"].map((n) => <Pic key={n} name={n} eager />)}</div>
      </header>
      <nav aria-label="Sections"><div><a href="#skills">Skills</a><a href="#accolades">Accolades</a><a href="#work">Best work</a><a href="#service">Experience</a><a href="#courses">Courses</a><a href="#projects">All projects</a><a href="#story">Story</a><a href="#contact">Contact</a></div></nav>

      <section id="skills" className="leaf-skills"><div className="wrap">
        <Illuminated word="Skills" initial="i_s">{INTRO.what}</Illuminated>
        <Bar id="skills" />
        <ul className="roundels">{CRAFTS.map((c) => <li key={c.name}><span className="roundel"><Pic name={c.art} /></span><h3>{c.name}</h3><p>{c.note}</p></li>)}</ul>
        <dl className="roll">{SKILL_ROLL.map((g) => <div key={g.group}><dt>{g.group}</dt><dd><ul>{g.items.map((s) => <li key={s}>{s}</li>)}</ul></dd></div>)}</dl>
      </div><Creature id="snail2" side="right" /></section>

      <section id="accolades" className="leaf-accolades"><div className="wrap">
        <Illuminated word="Accolades" initial="i_a" />
        <Bar id="hall" />
        <ul className="banners">{won.map((a) => <li key={a.id}><Pic name={a.art} /><p className="value">{a.value(stats)}</p><p>{a.desc}</p></li>)}</ul>
        <ul className="medals">{rest.map((a) => <li key={a.id}><Pic name={a.art} /><div><h3>{a.value(stats)}</h3><p>{a.desc}</p>{a.source && <p className="meta">Source: {a.url ? <a href={a.url}>{a.source}</a> : a.source}</p>}</div></li>)}</ul>
        <div className="mun" id="mun"><h3>Model United Nations</h3><ul>{[...MUNS].sort((a, b) => b.year - a.year).map((m) => <li key={`${m.conference}${m.year}${m.committee}`}><span className="placard">{m.short ?? m.committee}</span><div><b>{m.conference} {m.year}</b>{m.award && <span className="value">{m.award}</span>}<p>{[m.committee, m.portfolio, m.role].filter(Boolean).join(", ")}</p>{m.note && <p>{m.note}</p>}{m.url && <a href={m.url}>Read more</a>}</div></li>)}</ul></div>
      </div><Creature id="snail" side="left" /></section>

      <section id="work" className="leaf-work"><div className="wrap">
        <Illuminated word="Finest work" initial="i_f" />
        {best.map((ps, i) => { const pair = ps.length > 1; return <article key={ps[0].id} className={i % 2 ? "spread flip" : "spread"}><div className={`plate f${i % 4}${pair ? " pair" : ""}`}>{ps.map((p) => <Pic key={p.id} name={p.art} />)}</div>
          <div>{pair && <h3>{ps.map((p) => p.name).join(" & ")}</h3>}{ps.map((p) => <div key={p.id} className={pair ? "half" : undefined}>{pair ? <h4>{p.name}</h4> : <h3>{p.name}</h3>}<p className="claim">{p.featured}</p><p>{describe(p, stats)}</p><p className="meta">{facts(p, stats)}</p><To p={p} btn /></div>)}</div></article>; })}
      </div><Creature id="rabbit" side="right" /></section>

      <section id="service" className="leaf-service"><div className="wrap">
        <Illuminated word="Experience" initial="i_e">Communities I have helped to run, as staff or as a developer.</Illuminated>
        <Service />
      </div><Creature id="imp" side="left" /></section>

      <section id="courses" className="leaf-courses"><div className="wrap">
        <Illuminated word="Learning" initial="i_l" />
        <div className="pages">{COURSES.map((c) => <article key={c.name}><Pic name={c.art} /><h3>{c.name}</h3><p className="meta">Taught by {c.by}</p><p>{c.desc}</p><p className="meta">{c.tools.join(", ")}</p></article>)}</div>
      </div><Creature id="fox" side="right" /></section>

      <section id="projects" className="leaf-projects"><div className="wrap">
        <Illuminated word="Directory of works" initial="i_d">Picture all my projects as a medieval city. Every kind of work has a quarter of its own, and every project is a building in it. Pick a quarter and walk in.</Illuminated>
        <Directory groups={wards.map((r) => { const mine = others(r.id); return { id: r.id, name: r.kind, count: mine.length, body: <><header><Pic name={r.art} /><h3>{r.name}</h3><Bar id={r.id} /></header><Room id={r.id}><ul className="works">{mine.map((p) => <li key={p.id}><h4>{p.name}{p.status && <small>{{ ruin: "offline", fork: "fork", retired: "retired" }[p.status]}</small>}</h4><p>{describe(p, stats)}</p><p className="meta">{facts(p, stats)}</p><To p={p} /></li>)}</ul>{!mine.length && <p className="works">{inRegion(r.id).map((p) => p.name).join(" and ")} stands here so far, and has a page of its own among the finest work above.</p>}</Room></> }; })} />
      </div><Creature id="hare" side="left" /></section>

      <section id="story" className="leaf-story">
        <Story story={stats.story}><Illuminated word="The story so far" initial="i_t" /></Story>
        <Creature id="owl" side="right" />
      </section>

      <section id="contact" className="leaf-contact"><div className="wrap">
        <Illuminated word="Post a letter" initial="i_p" />
        <Bar id="ravens" />
        <Room id="ravens"><ul className="posts">{CONTACT.map((c) => <li key={c.name}><a href={c.url}><Pic name="bird" /><span><b>{c.name}</b><small>{c.note}</small></span></a></li>)}</ul></Room>
        <footer><Pic name="o_flourish" /><p>Download counts come from Modrinth{stats.live ? " and refresh hourly" : ", saved on 24 December 2026"}. The story comes from <a href="https://tutla.net/about">tutla.net</a>. The art is from medieval manuscripts, see the <Link href="/credits">credits</Link>.</p></footer>
      </div></section>
    </main></Halls>
  );
}
