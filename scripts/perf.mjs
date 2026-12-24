// Usage: node scripts/perf.mjs   Weight of the front page, what a game adds, and frame times while scrolling. Needs a production build on port 3100.
import { chromium } from "playwright-core";
const url = process.env.URL ?? "http://localhost:3100", b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [name, o, throttle] of [["desktop", { viewport: { width: 1600, height: 900 } }, 1], ["phone, 4x slower CPU", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }, 4]]) {
  const p = await (await b.newContext(o)).newPage(), c = await p.context().newCDPSession(p); await c.send("Network.enable"); await c.send("Emulation.setCPUThrottlingRate", { rate: throttle }); let bytes = 0; c.on("Network.loadingFinished", (e) => (bytes += e.encodedDataLength)); const mb = () => (bytes / 1048576).toFixed(2);
  const t = Date.now(); await p.goto(url, { waitUntil: "load" }); const ms = Date.now() - t; await p.waitForTimeout(500); console.log(`${name}: ${mb()} MB, loaded after ${ms} ms`);
  const f = await p.evaluate(() => new Promise((r) => { const d = []; let l = performance.now(); const go = (n) => { d.push(n - l); l = n; scrollBy({ top: 30, behavior: "instant" }); if (d.length < 240) requestAnimationFrame(go); else { d.sort((a, b) => a - b); r([d[120], d[228]]); } }; requestAnimationFrame(go); })); console.log(`  scrolling: median ${f[0].toFixed(1)} ms, 95th ${f[1].toFixed(1)} ms a frame`);
  const was = bytes; await p.locator("#play-relics").click(); await p.waitForSelector(".hall canvas"); await p.waitForTimeout(1500); console.log(`  the 3D hall adds ${((bytes - was) / 1048576).toFixed(2)} MB, only when opened`); await p.close();
}
await b.close();
