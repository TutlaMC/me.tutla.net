// Usage: node scripts/sizes.mjs <width>x<height> <games|rooms> [shot-dir]   Opens every game and menu, or every section and page, at one screen size.
// Fails on sideways overflow, on buttons under 44 px, and on panels that leave the screen.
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
    if (e.disabled || e.matches(".seat") /* 7 px more to press on each side, from ::before */ || e.closest("nextjs-portal, [inert]") || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = e.getBoundingClientRect(); if (!r.width) continue; if (e.tagName === "A" && getComputedStyle(e).display === "inline") continue; // a link in a sentence
    const n = (e.getAttribute("aria-label") || e.textContent || e.type).trim().slice(0, 24);
    if (r.height < 43.5 && !(e.tagName === "A" && e.closest("p.meta, footer"))) out.push(`"${n}" (${e.closest("[class]")?.className}) is ${r.width | 0}x${r.height | 0}`);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = cx > 0 && cy > 0 && cx < innerWidth && cy < innerHeight && document.elementFromPoint(cx, cy); if (top && !e.contains(top) && !top.contains(e) && !top.closest(".scroll nav, .music")) out.push(`"${n}" is covered by ${top.className || top.tagName}`);
    if (r.width < 43.5) out.push(`"${n}" (${e.closest("[class]")?.className}) is ${r.width | 0}x${r.height | 0}`);
  } return out; })) bad.add(`${name}: ${m}`); };
await p.goto(url); await p.waitForTimeout(700);
if (half === "rooms") { await check("closed"); await shot("closed"); for (const u of ["/credits", "/nowhere"]) { await p.goto(url + u); await p.waitForTimeout(250); await check(u); } await p.goto(url); await p.waitForTimeout(700); }
for (const id of half === "rooms" ? ["about", "square", "tusan", "discord", "minecraft", "games", "contact"] : []) {
  try { await p.locator(`#${id}-open`).click(); await p.waitForSelector(`.room#${id}-open`); await p.waitForFunction(() => !document.querySelector(".unlocking")); await p.waitForTimeout(800); await check(id); await shot(id); if (id === "square") { await p.locator(".street button").first().click(); await p.waitForTimeout(1500); await check("door"); } } catch (e) { bad.add(`${id}: ${e.message.split("\n")[0]}`); }
}
const close = async () => { await p.keyboard.press("Escape"); await p.waitForFunction(() => !document.querySelector("dialog")); };
if (half === "rooms") for (const f of [0, 0.5, 1]) { await p.evaluate((q) => { const m = document.querySelector(".march"); scrollTo({ top: m.getBoundingClientRect().top + scrollY + (m.offsetHeight - m.firstElementChild.offsetHeight) * q, behavior: "instant" }); }, f); await p.waitForTimeout(900); await check(`story ${f}`); await shot(`story${f}`); if (f === 0.5) { const c = await p.evaluate(() => { const m = document.querySelector(".march"); return m.classList.contains("plain") ? "plain" : [...document.querySelectorAll(".frieze li")].some((l) => l.getBoundingClientRect().bottom > innerHeight + 1) ? "cut" : "held"; }); console.log(`     ${size} story: ${c}`); if (c === "cut") bad.add("story: a moment is cut off"); } }
if (half === "games") { for (const id of ["anvil", "relics", "stage", "case"]) { try { await p.locator(`#play-${id}`).click(); await p.waitForSelector("dialog .place-head", { timeout: 9000 }); await p.waitForFunction(() => !document.querySelector(".unlocking")); await p.waitForTimeout(700); await check(id); await shot(id); } catch (e) { bad.add(`${id}: ${e.message.split("\n")[0]}`); } await close(); }
  await p.locator(".creature").first().click(); await p.waitForTimeout(600); await check("creature"); await close(); }
console.log(bad.size ? "FAIL" : "ok  ", size, half, `${seen} screens`, bad.size ? "\n     " + [...bad].slice(0, 40).join("\n     ") : ""); if (bad.size) process.exitCode = 1; await b.close();
