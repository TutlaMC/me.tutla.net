// Lets plain Node import the TypeScript in src/, with its "@/" paths. Used by the check scripts.
import { registerHooks } from "node:module";
const src = new URL("../src/", import.meta.url).href;
registerHooks({ resolve(s, c, next) { if (s === "server-only") return { url: "data:text/javascript,", shortCircuit: true }; if (s.startsWith("@/")) s = src + s.slice(2); if (/^(\.|file:)/.test(s) && !/\.\w+$/.test(s)) s += ".ts"; return next(s, c); } });
