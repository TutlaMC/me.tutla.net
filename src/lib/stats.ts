import "server-only";
import { PROJECTS, type Stats } from "@/data/realm";
import { correct } from "@/data/corrections";
import { readmeIntro, studioWords, tidy } from "@/data/words";
import { SAVED_STORY, STORY_URL, parseStory } from "@/data/story";

/** Counts read on 24 December 2026, used when a service cannot be reached. */
const SAVED: Stats = {
  live: false, story: SAVED_STORY, words: {}, total: 41217,
  modrinth: { "spoofer-plus": 697, donate: 223, ctml: 30, "pvp-plus-plugin": 2441, "tutla-client": 417, "ccs-editor": 779, leavebind: 2388, "leave-this-go-back": 6235, "manhunt-plus": 26811, tums: 109, hardplayers: 645, noscreenshare: 442, "server-player-hider": 312 },
  stars: { "Tutla-Studios/Tusk": 5, "Tutla-Studios/manhunt-plus": 3, "Tutla-Studios/tutla-assistant": 2, "TutlaMC/trueclient": 2, "Tutla-Studios/medieval-manuscript-assets": 1 },
};

async function get(url: string) {
  const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500), headers: { "User-Agent": "portfolio-site" } });
  if (!res.ok) throw new Error(`${res.status}`);
  return res;
}
const json = async (url: string): Promise<unknown> => (await get(url)).json();

export async function getStats(): Promise<Stats> {
  const slug = (p: { github?: string; repo?: string }) => (p.github ?? p.repo?.replace("https://github.com/", "") ?? "").toLowerCase(), readmes = PROJECTS.filter((p) => p.words === "readme");
  const [mods, repos, own, studio, ...pages] = await Promise.allSettled([
    json("https://api.modrinth.com/v3/organization/tutla-studios/projects"),
    json("https://api.github.com/orgs/Tutla-Studios/repos?per_page=100"),
    json("https://api.github.com/users/TutlaMC/repos?per_page=100"),
    get(STORY_URL).then((r) => r.text()),
    ...readmes.map((p) => get(`https://raw.githubusercontent.com/${slug(p)}/HEAD/README.md`).then((r) => r.text())),
  ]);
  const out: Stats = { ...SAVED, modrinth: { ...SAVED.modrinth }, stars: { ...SAVED.stars }, words: {} };
  const summary: Record<string, string> = {}, about: Record<string, string> = {};
  if (mods.status === "fulfilled" && Array.isArray(mods.value) && mods.value.length) {
    let total = 0;
    for (const p of mods.value) {
      if (typeof p?.slug !== "string" || !Number.isFinite(p?.downloads)) continue;
      summary[p.slug] = tidy(p.summary ?? p.description); out.modrinth[p.slug] = p.downloads; total += p.downloads;
    }
    if (total) { out.total = total; out.live = true; }
  }
  for (const r of [repos, own]) {
    if (r.status !== "fulfilled" || !Array.isArray(r.value)) continue;
    for (const p of r.value) {
      if (typeof p?.full_name !== "string") continue;
      if (Number.isFinite(p.stargazers_count)) out.stars[p.full_name] = p.stargazers_count;
      if (!p.fork) about[p.full_name.toLowerCase()] = tidy(p.description); // a fork's description was written by somebody else
    }
  }
  const text = studio.status === "fulfilled" ? studio.value : "", story = parseStory(text), list = studioWords(text); if (story.length) out.story = story;
  // GitHub's own description first (tutla.net's where the project asks for it), then the README or Modrinth. What is still missing keeps its saved text.
  for (const p of PROJECTS) {
    const page = pages[readmes.indexOf(p)], words = (p.words === "studio" && list[p.name]) || about[slug(p)] || (page?.status === "fulfilled" && readmeIntro(page.value)) || (p.words !== "readme" && summary[p.modrinth ?? ""]);
    if (words) out.words[p.id] = words;
  }
  out.story = out.story.map((m) => ({ year: correct(m.year), title: correct(m.title), desc: correct(m.desc) }));
  return out;
}
