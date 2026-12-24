// Run: node scripts/check-logic.mts   The toy script and the texts read from other pages.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { ScriptError, parse, run } from "../src/game/script.ts";
const prog = (b: string) => `on event_message\n${b}\nend`;
assert.deepEqual(run(parse(prog('if message is "hi"\nsend "yo {message}"\nelse\nbow\nend')), "HI"), [{ do: "say", text: "yo HI" }]);
assert.deepEqual(run(parse(prog('if message is "hi"\nsend "yo"\nelse\nbow\nend')), "no"), [{ do: "bow" }]);
assert.equal(run(parse(prog("loop 99 times\nloop 99 times\njump\nend\nend")), "").length, 40);
for (const bad of ["", "bow", "on event_message\nbow", prog("dance"), prog("send hi"), prog("summon taxman"), prog("loop 2 times"), prog("bow\nend\nbow"), prog("loop 2 times\n".repeat(9))]) assert.throws(() => parse(bad), ScriptError, bad);
console.log("logic ok");

// The story is read from a page on tutla.net, so a changed page must give nothing rather than nonsense.
const { SAVED_STORY, parseStory } = await import("../src/data/story.ts");
const page = (b: string) => `# Tutla\n\n- **No** — Not: this.\n\n## Studio Timeline\n\n${b}\n\n## External Links\n\n- **No** — Nor: this.\n`;
assert.deepEqual(parseStory(page("- **May 2024** — May Progression 2024: Shop: open. A — B.\n- **2026** — Today: Now.")), [{ year: "May 2024", title: "May Progression 2024", desc: "Shop: open. A — B." }, { year: "2026", title: "Today", desc: "Now." }]);
for (const bad of ["", "<html>down</html>", page("nothing here"), page("- May 2024: x")]) assert.deepEqual(parseStory(bad), []);
assert.equal(parseStory(page(SAVED_STORY.map((m) => `- **${m.year}** — ${m.title}: ${m.desc}`).join("\n"))).length, SAVED_STORY.length);
console.log("story parser ok");

// Project descriptions come from pages written for other readers, so only plain prose may get through.
const { readmeIntro, studioWords, tidy } = await import("../src/data/words.ts");
assert.equal(readmeIntro("# Name\n\n[![x](y)](z)\n<img src=x>\n\n```sh\nnpm i\n```\n- a list\n\n> **Bold** plugin for [Paper](u), with `code`.\n> Second one.\n\nLater."), "Bold plugin for Paper, with code. Second one.");
for (const none of ["", "# Only a title", "| a | b |\n|---|---|", "```\ncode\n```"]) assert.equal(readmeIntro(none), "");
assert.ok(tidy("One sentence here. ".repeat(40)).length <= 280); assert.equal(tidy(null), ""); assert.equal(tidy("x".repeat(900)), "");
assert.deepEqual(studioWords("## Projects\n\n- **Twoice** *(Linux Exclusive)* — Linux Audio. A voice changer. For Linux [Wiki](w)\n- **CTML** — UI. Screens. [GitHub](g) · [Wiki](w)\n\n## Studio Timeline\n- **No** — a. b"), { Twoice: "A voice changer. For Linux", CTML: "Screens." });
console.log("descriptions ok");

// Every song needs something to play.
const { SONGS, appleId } = await import("../src/data/songs.ts");
for (const s of SONGS) assert.ok(s.file ? existsSync(new URL(`../public${s.file}`, import.meta.url)) : appleId(s.apple), `${s.title} has neither a file nor a usable Apple Music link`);
for (const l of ["https://music.apple.com/us/album/x/1?i=22", "https://music.apple.com/us/album/x/1?uo=4&i=22", "https://music.apple.com/us/song/x/22", "https://music.apple.com/us/song/22"]) assert.deepEqual(appleId(l), { shop: "us", id: "22" });
for (const l of ["", "https://evil.example/us/song/22", "https://music.apple.com/us/album/x/1"]) assert.equal(appleId(l), null);
console.log("songs ok");
