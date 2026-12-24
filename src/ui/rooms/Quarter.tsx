"use client";
import { PROJECTS, inRegion, type Project } from "@/data/realm";
import { Cards } from "../bits";
import type { RoomProps } from "../halls";

const SIDES: [string, string, (p: Project) => boolean][] = [["Plugins Row", "Installed on a server. Players need nothing.", (p) => p.wing === "plugin"], ["Mods Row", "Installed in your own game.", (p) => p.wing === "mod"], ["The toolmakers", "What the rest is made with.", (p) => !p.wing]];
/** Every project of one district as a full card. Tusk Street ends in two quarters, so TuskCord is named in both. */
export default function Quarter({ stats, id }: RoomProps) {
  const all = inRegion(id);
  if (id === "modrinth") return SIDES.map(([name, note, mine]) => <section key={name}><h4 className="rest">{name}</h4><p className="quiet">{note}</p><Cards items={all.filter(mine)} stats={stats} /></section>);
  return <><Cards items={all} stats={stats} />{id === "discord" && <><h4 className="rest">Across the street, in the Tusan Quarter</h4><Cards items={PROJECTS.filter((p) => p.id === "tuskcord")} stats={stats} /></>}</>;
}
