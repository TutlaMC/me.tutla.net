// Run: node scripts/check-world.mts   Can every place be reached, and is every entry both on the map and in the scroll?
// Needs a server for the scroll: URL=http://localhost:3000
import assert from "node:assert/strict";
import "./alias.mjs";
const D: any = await import("../src/data/realm.ts"), L: any = await import("../src/data/landmarks.ts"), St: any = await import("../src/data/story.ts"), T: any = await import("../src/game/terrain.ts");

// The story lives on tutla.net. It must still parse there, and whatever it says must be what this site shows.
const story = St.parseStory(await (await fetch(St.STORY_URL, { headers: { "User-Agent": "portfolio-site" } })).text()), MARKS = [...L.MARKS, ...L.milestones(story)];
assert.ok(story.length >= 5, `only ${story.length} moments could be read from ${St.STORY_URL}`); console.log(`story ok: ${story.length} moments from tutla.net`);
const places = [...D.REGIONS, ...D.PROJECTS, ...MARKS, ...D.MARGINALIA], ids = places.map((p) => p.id);
assert.equal(new Set(ids).size, ids.length, "two places share an id: " + ids.filter((x, i) => ids.indexOf(x) !== i));
for (const few of [false]) { T.buildTerrain(); const houses = T.buildHouses(few); assert.ok(houses.length > 300, `only ${houses.length} houses`); }
const lost = places.filter((p) => ![[0, 2.2], [2, 2], [-2, 2], [0, 4], [3, 0], [-3, 0]].some(([x, z]) => T.walkable(p.x + x, p.z + z) && T.findPath(-101, 11, p.x + x, p.z + z)));
assert.deepEqual(lost.map((p) => p.id), [], "no road leads here");
console.log(`reach ok: ${places.length} places, ${T.buildHouses().length} houses`);

// A cached picture sheet must never be read with a newer layout: the version in its address has to match the art.
const { createHash } = await import("node:crypto"), { readFileSync, readdirSync } = await import("node:fs"), at = (f: string) => new URL(`../${f}`, import.meta.url);
const hash = createHash("sha256").update(readFileSync(at("src/data/art.json"))); for (const f of [...readdirSync(at("public/art")).filter((f) => /^atlas.*webp$/.test(f)), ...readdirSync(at("public/art/ui")).map((f) => `ui/${f}`)].sort()) hash.update(readFileSync(at(`public/art/${f}`)));
assert.equal(JSON.parse(readFileSync(at("src/data/art-version.json"), "utf8")).v, hash.digest("hex").slice(0, 10), "the art changed without a new version; run scripts/build-art.py");
console.log("art version ok");

const lists: [string, any[]][] = [["craft", D.CRAFTS], ["skills", D.SKILL_ROLL], ["course", D.COURSES], ["service", D.SERVICE], ["time", story], ["accolade", D.ACCOLADES], ["mun", D.MUNS], ["contact", D.CONTACT]];
for (const [of, list] of lists) list.forEach((_, i) => assert.ok(MARKS.some((m: any) => m.of === of && m.i === i), `${of} ${i} has no spot on the map`));
for (const p of D.PROJECTS) assert.ok(D.REGIONS.some((r: any) => r.id === p.region), `${p.id} has no district`);
console.log("map ok: every entry has a spot");

const entity: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", nbsp: " " };
const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const html = await (await fetch(`${process.env.URL ?? "http://localhost:3000"}/scroll`)).text();
const text = flat(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/&(#x27|\w+);/g, (m, e) => entity[e] ?? m));
const { getStats }: any = await import("../src/lib/stats.ts"), stats = await getStats(), { describe }: any = await import("../src/data/words.ts");
assert.ok(Object.keys(stats.words).length >= 15, `only ${Object.keys(stats.words).length} projects described from outside`); console.log(`words ok: ${Object.keys(stats.words).length} of ${D.PROJECTS.length} projects described by GitHub, Modrinth or tutla.net`);
const want: string[] = [D.INTRO.who, D.INTRO.what, ...D.NUMBERS.map((n: any) => n.label), ...D.CRAFTS.flatMap((c: any) => [c.name, c.note]), ...D.SKILL_ROLL.flatMap((g: any) => [g.group, ...g.items]), ...D.COURSES.flatMap((c: any) => [c.name, c.by, c.desc, ...c.tools]), ...D.SERVICE.flatMap((s: any) => [s.name, s.role, s.desc, s.time]), ...story.flatMap((t: any) => [t.year, t.title, t.desc]), ...D.ACCOLADES.map((a: any) => a.desc), ...D.MUNS.flatMap((m: any) => [m.conference, m.committee, m.award, m.note]), ...D.CONTACT.map((c: any) => c.name), ...D.PROJECTS.flatMap((p: any) => [p.name, describe(p, stats), p.featured])].filter(Boolean);
assert.deepEqual(want.filter((w) => !text.includes(flat(w))), [], "missing from the scroll");
for (const u of [...D.PROJECTS.flatMap((p: any) => [p.url, p.repo, p.wiki]), ...D.CONTACT.map((c: any) => c.url)].filter(Boolean)) assert.ok(html.includes(u.replace(/&/g, "&amp;")), `the scroll does not link to ${u}`);
const part = (id: string) => html.slice(html.indexOf(`<section id="${id}"`)).split('<section id="')[1], listed = [...(part("work") + part("projects")).matchAll(/<h[34]>([^<]+)/g)].map((m) => m[1].replace(/&amp;/g, "&"));
for (const p of D.PROJECTS) assert.equal(listed.filter((n) => n === p.name).length, 1, `${p.name} should be in the scroll's project lists exactly once`);
console.log(`scroll ok: ${want.length} texts and every link`);
