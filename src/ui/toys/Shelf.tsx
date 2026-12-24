"use client";
import type { Project, Stats } from "@/data/realm";
import { Cut } from "../bits";

export function Shelf({ title, items, stats, onProject }: { title: string; items: Project[]; stats: Stats; onProject: (id: string) => void }) {
  return <section className="shelf"><h3>{title}</h3><ul>{items.map((p) => <li key={p.id}><button onClick={() => onProject(p.id)}><Cut name={p.art} h={66} /><span><b>{p.name}</b><small>{p.kind}{p.modrinth && stats.modrinth[p.modrinth] ? `, ${stats.modrinth[p.modrinth].toLocaleString("en-GB")} downloads` : ""}</small></span></button></li>)}</ul></section>;
}
