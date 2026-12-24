"use client";
import { inRegion } from "@/data/realm";
import { Cut, ProjectBody } from "../bits";
import type { ToyProps } from "../Realm";

export default function Workshops({ stats }: ToyProps) {
  return <div className="benches">{inRegion("workshops").map((p) => <article key={p.id}><div className="kiln" aria-hidden><Cut name={p.art} h={150} />{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}</div><div><ProjectBody p={p} stats={stats} /></div></article>)}</div>;
}
