// Usage: node scripts/shot.mjs <out-prefix> [w] [h]   Opens the realm and takes a few pictures.
import { chromium } from "playwright-core";
const [out, w = 1440, h = 810] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 900)));
p.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 600)));
await p.goto("http://localhost:3000", { waitUntil: "load" });
await p.waitForSelector(".realm.ready", { timeout: 30000 });
console.log("gpu:", await p.evaluate(() => { const g = document.createElement("canvas").getContext("webgl2"); const e = g.getExtension("WEBGL_debug_renderer_info"); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
await p.waitForTimeout(2600); await p.screenshot({ path: `${out}-1title.jpg`, type: "jpeg", quality: 82 });
await p.click(".title .btn"); await p.waitForTimeout(3500); await p.screenshot({ path: `${out}-2ride.jpg`, type: "jpeg", quality: 82 });
await p.evaluate(() => { realm.revealAll(); realm.toggleMap(); }); await p.waitForTimeout(3000); await p.screenshot({ path: `${out}-3map.jpg`, type: "jpeg", quality: 82 });
await p.evaluate(() => { realm.jump("tourney"); realm.descend(0.42); }); await p.waitForTimeout(2600); await p.screenshot({ path: `${out}-4tourney.jpg`, type: "jpeg", quality: 82 });
await p.evaluate(() => { realm.jump("city"); realm.descend(0.4); realm.hour = 22; }); await p.waitForTimeout(2600); await p.screenshot({ path: `${out}-5night.jpg`, type: "jpeg", quality: 82 });
console.log("fps", await p.evaluate(() => Math.round(realm.fps)));
await b.close();
