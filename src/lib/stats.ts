import "server-only";
import type { Stats } from "@/data/realm";

/** Counts read on 24 December 2026, used when a service cannot be reached. */
const SAVED: Stats = {
  live: false, total: 41217,
  modrinth: { "spoofer-plus": 697, donate: 223, ctml: 30, "pvp-plus-plugin": 2441, "tutla-client": 417, "ccs-editor": 779, leavebind: 2388, "leave-this-go-back": 6235, "manhunt-plus": 26811, tums: 109, hardplayers: 645, noscreenshare: 442, "server-player-hider": 312 },
  stars: { "Tutla-Studios/Tusk": 5, "Tutla-Studios/manhunt-plus": 3, "Tutla-Studios/tutla-assistant": 2, "TutlaMC/trueclient": 2, "Tutla-Studios/medieval-manuscript-assets": 1 },
};

async function json(url: string): Promise<unknown> {
  const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500), headers: { "User-Agent": "portfolio-site" } });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

export async function getStats(): Promise<Stats> {
  const [mods, repos, own] = await Promise.allSettled([
    json("https://api.modrinth.com/v3/organization/tutla-studios/projects"),
    json("https://api.github.com/orgs/Tutla-Studios/repos?per_page=100"),
    json("https://api.github.com/users/TutlaMC/repos?per_page=100"),
  ]);
  const out: Stats = { ...SAVED, modrinth: { ...SAVED.modrinth }, stars: { ...SAVED.stars } };
  if (mods.status === "fulfilled" && Array.isArray(mods.value) && mods.value.length) {
    let total = 0;
    for (const p of mods.value) {
      if (typeof p?.slug !== "string" || !Number.isFinite(p?.downloads)) continue;
      out.modrinth[p.slug] = p.downloads; total += p.downloads;
    }
    if (total) { out.total = total; out.live = true; }
  }
  for (const r of [repos, own]) {
    if (r.status !== "fulfilled" || !Array.isArray(r.value)) continue;
    for (const p of r.value) if (typeof p?.full_name === "string" && Number.isFinite(p?.stargazers_count)) out.stars[p.full_name] = p.stargazers_count;
  }
  return out;
}
