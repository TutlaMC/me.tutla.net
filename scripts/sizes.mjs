// Usage: node scripts/sizes.mjs <width>x<height> <panels|rest> [shot-dir]   Opens every panel, or every page, card and menu, at one screen size.
// Fails on sideways overflow, on buttons under 44 px, and on panels that leave the screen. Needs the dev server.
import { chromium } from "playwright-core";
const [size, half, dir] = process.argv.slice(2), [width, height] = size.split("x").map(Number), url = process.env.URL ?? "http://localhost:3000", touch = Math.min(width, height) <= 800;
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await (await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch })).newPage(), bad = new Set(); let seen = 0; p.setDefaultTimeout(6000);
await p.addInitScript(() => addEventListener("DOMContentLoaded", () => { const s = new CSSStyleSheet(); s.replaceSync("nextjs-portal{display:none}"); document.adoptedStyleSheets = [s]; })); // the dev badge
p.on("pageerror", (e) => bad.add("PAGEERROR " + e.message.slice(0, 200)));
const shot = (n) => dir && p.screenshot({ path: `${dir}/${size}-${n}.jpg`, type: "jpeg", quality: 75, scale: "css" });
const check = async (name) => { seen++; for (const m of await p.evaluate(() => {
  const out = [], d = [...document.querySelectorAll("dialog[open]")].pop(), root = d ?? document, box = d?.querySelector(".panel-in"), vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) out.push(`page overflows by ${document.documentElement.scrollWidth - vw}`);
  if (box) { if (box.scrollWidth > box.clientWidth + 1) out.push(`panel overflows by ${box.scrollWidth - box.clientWidth}`); const r = box.getBoundingClientRect(); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push("panel leaves the screen"); }
  for (const e of root.querySelectorAll("button, a, input, textarea, select")) {
    if (e.disabled || e.matches(".seat") /* 7 px more to press on each side, from ::before */ || e.closest(".labels, nextjs-portal, [inert]") || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = e.getBoundingClientRect(); if (!r.width) continue; if (e.tagName === "A" && getComputedStyle(e).display === "inline") continue; // a link in a sentence
    const n = (e.getAttribute("aria-label") || e.textContent || e.type).trim().slice(0, 24);
    if (r.height < 43.5 && !(e.tagName === "A" && e.closest("p.meta, footer"))) out.push(`"${n}" (${e.closest("[class]")?.className}) is ${r.width | 0}x${r.height | 0}`);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = cx > 0 && cy > 0 && cx < innerWidth && cy < innerHeight && document.elementFromPoint(cx, cy); if (top && !e.contains(top) && !top.contains(e) && !top.closest(".scroll nav")) out.push(`"${n}" is covered by ${top.className || top.tagName}`);
    if (r.width < 43.5) out.push(`"${n}" (${e.closest("[class]")?.className}) is ${r.width | 0}x${r.height | 0}`);
    if (!d && e.closest(".realm") && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)) out.push(`"${n}" is off the screen`);
  } return out; })) bad.add(`${name}: ${m}`); };
if (half === "rest") for (const u of ["/scroll", "/credits", "/nowhere"]) { await p.goto(url + u); await p.waitForTimeout(250); await check(u); if (u === "/scroll") await shot("scroll"); }
await p.goto(url); await p.waitForSelector(".realm.ready", { timeout: 60000 }); await p.waitForTimeout(2000); await check("title"); await shot("title");
await p.click(".title .btn"); await p.waitForTimeout(1500); await check("riding"); await shot("riding");
await p.locator(".hud-nav button").first().click(); await p.waitForTimeout(1700); await check("map"); await shot("map"); await p.locator(".hud-nav button").first().click();
const close = async () => { await p.keyboard.press("Escape"); await p.waitForTimeout(120); };
const open = async (id) => { await p.evaluate((i) => realm.jump(i), id); await p.waitForTimeout(150); await p.locator(".prompt .btn").click({ timeout: 5000 }); await p.waitForSelector("dialog[open]"); await p.waitForTimeout(500); };
if (half === "panels") for (const id of ["guild", "square", "tusan", "discord", "modrinth", "games", "workshops", "oldtown", "keep", "hall", "tavern", "ravens"]) {
  try { await open(id); await p.waitForSelector("dialog .place-head", { timeout: 9000 }); await p.waitForTimeout(500); await check(id); await shot(id); if (id === "guild" || id === "keep") { const c = p.locator("dialog .chips").first().locator("button"); for (let i = 1; i < (await c.count()); i++) { await c.nth(i).click(); await p.waitForTimeout(350); await check(`${id} view ${i}`); await shot(`${id}${i}`); } } } catch (e) { bad.add(`${id}: ${e.message.split("\n")[0]}`); } await close();
}
if (half === "rest") for (const id of ["manhunt", "craft-0", "skills-1", "course-0", "service-0", "time-2", "accolade-1", "mun-0", "contact-0", "gate-w"]) { try { await open(id); await check(id); if (/manhunt|service/.test(id)) await shot(id); } catch (e) { bad.add(`${id}: ${e.message.split("\n")[0]}`); } await close(); }
if (half === "rest") for (let i = 1; i <= 5; i++) { await p.locator(".hud-nav button").nth(i).click(); await p.waitForTimeout(400); await check(`menu ${i}`); if (i < 3) await shot(`menu${i}`); await close(); }
console.log(bad.size ? "FAIL" : "ok  ", size, half, `${seen} screens`, bad.size ? "\n     " + [...bad].slice(0, 40).join("\n     ") : ""); if (bad.size) process.exitCode = 1; await b.close();
