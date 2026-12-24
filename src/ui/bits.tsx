"use client";
import { useEffect, useRef, type ReactNode } from "react";
import ART from "@/data/art.json";
import { describe } from "@/data/words";
import { picUrl } from "@/data/pic";
import { STATUS, type Project, type Stats } from "@/data/realm";

const art = ART as unknown as Record<string, { w: number; h: number; face: number }>;

export function Cut({ name, className, h, flip, alt = "", eager }: { name: string; className?: string; h?: number; flip?: boolean; alt?: string; eager?: boolean }) {
  const a = art[name];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={picUrl(name)} alt={alt} width={h ? Math.round((h * a.w) / a.h) : a.w} height={h ?? a.h} className={className} draggable={false} loading={eager ? "eager" : "lazy"} decoding="async" style={flip ? { transform: "scaleX(-1)" } : undefined} />;
}

/** A native dialog: focus trapping and Escape come from the browser. */
export function Dialog({ label, onClose, children, className = "" }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} aria-label={label} className={`panel ${className}`} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="panel-in"><button className="close" onClick={onClose} aria-label="Close"><span aria-hidden>×</span></button>{children}</div>
    </dialog>
  );
}

export function Links({ p }: { p: Project }) {
  const l: [string, string | undefined][] = [[p.modrinth ? "Modrinth" : "Visit", p.url], [p.status === "ruin" ? "Old source" : "Source", p.repo], ["Wiki", p.wiki]];
  const live = l.filter((x): x is [string, string] => !!x[1]);
  if (!live.length) return <p className="quiet">{p.status === "ruin" ? "No public door here any more." : "Nothing public to link to yet."}</p>;
  return <div className="links">{live.map(([n, u], i) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className={i ? "btn ghost" : "btn"}>{n}</a>)}</div>;
}

export function Facts({ p, stats }: { p: Project; stats: Stats }) {
  const d = p.modrinth ? stats.modrinth[p.modrinth] : undefined, s = p.github ? stats.stars[p.github] : undefined;
  return (
    <ul className="facts">
      {d !== undefined && <li><b>{d.toLocaleString("en-GB")}</b> downloads</li>}
      {!!s && <li><b>{s}</b> {s === 1 ? "star" : "stars"}</li>}
      {p.status && <li>{STATUS[p.status]}</li>}
      {p.tech.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}

export function ProjectBody({ p, stats }: { p: Project; stats: Stats }) {
  return <><p className="kind">{p.kind}</p><h3>{p.name}</h3><p>{describe(p, stats)}</p><Facts p={p} stats={stats} /><Links p={p} /></>;
}

/** Full cards, for an opened section. */
export function Cards({ items, stats }: { items: Project[]; stats: Stats }) {
  return <ul className="cards">{items.map((p) => <li key={p.id}><Cut name={p.art} h={120} className={p.status} /><div><ProjectBody p={p} stats={stats} /></div></li>)}</ul>;
}
