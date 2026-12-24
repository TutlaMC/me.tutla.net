// Usage: node scripts/toys.mjs <out-prefix> <w> <h> <region...>   Opens each region panel and pictures it.
import { chromium } from "playwright-core";
const [out, w, h, ...ids] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 500)));
p.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 500)));
await p.goto("http://localhost:3000"); await p.waitForSelector(".realm.ready", { timeout: 40000 }); await p.click(".title .btn"); await p.waitForTimeout(600);
for (const id of ids) {
  await p.evaluate((i) => realm.jump(i), id); await p.waitForTimeout(500);
  await p.locator(".prompt .btn").click({ timeout: 5000 }); await p.waitForSelector("dialog .place-head"); await p.waitForTimeout(1700);
  await p.screenshot({ path: `${out}-${id}.jpg`, type: "jpeg", quality: 80 });
  const over = await p.evaluate(() => { const d = document.querySelector("dialog .panel-in"); return d.scrollWidth - d.clientWidth; }); if (over > 1) console.log(id, "overflows sideways by", over);
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
}
await b.close();
