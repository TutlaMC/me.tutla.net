// Run: node scripts/check-scroll.mts   Is every entry and link in the page, and is every picture both there and needed?
// Needs a server: URL=http://localhost:3000
import assert from "node:assert/strict";
import "./alias.mjs";
const D: any = await import("../src/data/realm.ts"), St: any = await import("../src/data/story.ts");

// The story lives on tutla.net. It must still parse there, and whatever it says must be what this site shows.
const story = St.parseStory(await (await fetch(St.STORY_URL, { headers: { "User-Agent": "portfolio-site" } })).text());
assert.ok(story.length >= 5, `only ${story.length} moments could be read from ${St.STORY_URL}`); console.log(`story ok: ${story.length} moments from tutla.net`);
// The version in every picture's address has to match the art, and every picture has to be there and in use.
const { createHash } = await import("node:crypto"), { globSync, readFileSync, readdirSync } = await import("node:fs"), at = (f: string) => new URL(`../${f}`, import.meta.url);
const hash = createHash("sha256").update(readFileSync(at("src/data/art.json"))), files = readdirSync(at("public/art/ui")).sort(); for (const f of files) hash.update(readFileSync(at(`public/art/ui/${f}`)));
const art = Object.keys(JSON.parse(readFileSync(at("src/data/art.json"), "utf8"))), code = globSync("src/**/*.{ts,tsx,css}", { cwd: at("") }).map((f) => readFileSync(at(f), "utf8")).join("\n");
assert.deepEqual(files, art.map((n) => `${n}.webp`).sort(), "art.json and the pictures differ");
assert.deepEqual(art.filter((n) => !new RegExp(`["|/]${n}["|.]`).test(code)), [], "pictures nobody uses");
assert.deepEqual([...new Set([...code.matchAll(/(?:\bart: |<(?:Cut|Pic) name=)"(\w+)"/g)].map((m) => m[1]))].filter((n) => !art.includes(n)), [], "pictures that are missing");
assert.equal(JSON.parse(readFileSync(at("src/data/art-version.json"), "utf8")).v, hash.digest("hex").slice(0, 10), "the art changed without a new version; run scripts/build-art.py");
console.log("art version ok");

const entity: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", nbsp: " " };
const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const html = await (await fetch(`${process.env.URL ?? "http://localhost:3000"}/`)).text();
const text = flat(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/&(#x27|\w+);/g, (m, e) => entity[e] ?? m));
const { getStats }: any = await import("../src/lib/stats.ts"), stats = await getStats(), { describe }: any = await import("../src/data/words.ts");
assert.ok(Object.keys(stats.words).length >= 15, `only ${Object.keys(stats.words).length} projects described from outside`); console.log(`words ok: ${Object.keys(stats.words).length} of ${D.PROJECTS.length} projects described by GitHub, Modrinth or tutla.net`);
const { correct } = await import("../src/data/corrections.ts");
const want: string[] = [D.INTRO.who, D.INTRO.what, ...D.NUMBERS.map((n: any) => n.label), ...D.CRAFTS.flatMap((c: any) => [c.name, c.note]), ...D.SKILL_ROLL.flatMap((g: any) => [g.group, ...g.items]), ...D.COURSES.flatMap((c: any) => [c.name, c.by, c.desc, ...c.tools]), ...D.SERVICE.flatMap((s: any) => [s.name, s.role, s.desc, s.time]), ...story.flatMap((t: any) => [t.year, t.title, t.desc].map(correct)), ...D.ACCOLADES.map((a: any) => a.desc), ...D.MUNS.flatMap((m: any) => [m.conference, m.committee, m.award, m.note]), ...D.CONTACT.map((c: any) => c.name), ...D.PROJECTS.flatMap((p: any) => [p.name, describe(p, stats), p.featured])].filter(Boolean);
assert.equal(correct(text), text, "a known slip is on the page"); assert.deepEqual(text.match(/\b(lol|too lazy|ew|tutla assistance|as of 2027|500k)\b/gi), null);
for (const g of D.SKILL_ROLL) assert.ok(g.items.length, `no finest work proves ${g.group}`); assert.ok(D.SKILL_ROLL.length <= 10);
assert.deepEqual(want.filter((w) => !text.includes(flat(w))), [], "missing from the scroll");
for (const u of [...D.PROJECTS.flatMap((p: any) => [p.url, p.repo, p.wiki]), ...D.CONTACT.map((c: any) => c.url)].filter(Boolean)) assert.ok(html.includes(u.replace(/&/g, "&amp;")), `the scroll does not link to ${u}`);
const part = (id: string) => html.slice(html.indexOf(`<section id="${id}"`)).split('<section id="')[1], listed = [...(part("work") + part("projects")).matchAll(/<h[34]>([^<]+)/g)].map((m) => m[1].replace(/&amp;/g, "&"));
for (const p of D.PROJECTS) assert.ok(D.REGIONS.some((r: any) => r.ward && r.id === p.region), `${p.id} has no district`);
// Finest works are not repeated in the directory, unless their quarter would otherwise be empty.
const names = (h: string) => [...h.matchAll(/<h[34]>([^<]+)/g)].map((m) => m[1].replace(/&amp;/g, "&")), best = names(part("work"));
for (const p of D.PROJECTS) assert.equal(listed.filter((n) => n === p.name).length, D.PROJECTS.every((q: any) => q.region !== p.region || best.includes(q.name)) ? 2 : 1, `${p.name} is in the scroll's project lists the wrong number of times`);
console.log(`scroll ok: ${want.length} texts and every link`);
