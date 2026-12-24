// Usage: node scripts/perf.mjs   Bytes before the map is usable (production build), frame times, and key views.
import { chromium } from "playwright-core";
const dir = process.argv[2], url = process.env.URL ?? "http://localhost:3100";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [name, o, throttle] of [["desktop", { viewport: { width: 1600, height: 900 } }, 1], ["phone, 4x slower CPU", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }, 4]]) {
  const p = await (await b.newContext(o)).newPage(), c = await p.context().newCDPSession(p); await c.send("Network.enable"); await c.send("Emulation.setCPUThrottlingRate", { rate: throttle }); let bytes = 0; c.on("Network.loadingFinished", (e) => (bytes += e.encodedDataLength));
  const t = Date.now(); await p.goto(url); await p.waitForSelector(".realm.ready", { timeout: 40000 }); const ms = Date.now() - t; await p.waitForTimeout(300); console.log(`${name}: ${(bytes / 1048576).toFixed(2)} MB, usable after ${ms} ms`);
  await p.click(".title .btn"); await p.waitForTimeout(2500); await p.keyboard.down("a");
  const f = await p.evaluate(() => new Promise((r) => { const d = []; let l = performance.now(); const go = (n) => { d.push(n - l); l = n; if (d.length < 240) requestAnimationFrame(go); else { d.sort((a, b) => a - b); r([d[120], d[228]]); } }; requestAnimationFrame(go); })); await p.keyboard.up("a"); console.log(`  frame time while riding: median ${f[0].toFixed(1)} ms, 95th ${f[1].toFixed(1)} ms`); await p.close();
}
await b.close();
