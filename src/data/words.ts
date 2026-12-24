import { correct } from "./corrections.ts";
import type { Project, Stats } from "./realm";
/** What each project says about itself. The text comes from GitHub, Modrinth and tutla.net; `desc` in realm.ts is the saved copy. */
export const describe = (p: Project, s: Stats) => correct((p.words !== "own" && s.words[p.id]) || p.desc);

const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/(\*\*|__|`)/g, "").replace(/\s+/g, " ").trim();
/** Whole sentences only, as many as fit, and always at least the first. */
function trim(s: string, max = 260) {
  let out = ""; for (const q of s.split(/(?<=[.!?])\s+(?=[A-Z])/)) { if (out && out.length + q.length >= max) break; out += (out ? " " : "") + q; }
  return out.length > 400 ? "" : out;
}
export const tidy = (s: unknown) => (typeof s === "string" ? trim(plain(s)) : "");

/** The first real paragraph of a README: no headings, badges, lists, tables, code or HTML. */
export function readmeIntro(md: string) {
  const got: string[] = []; let code = false;
  for (const raw of md.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    const l = raw.replace(/^\s*>\s?/, "").trim(); if (l.startsWith("```")) { code = !code; if (got.length) break; continue; } if (code) continue;
    if (!l || /^(#|<|\||[-*+] |\d+\. |-{3,}|={3,}|\*{3,}|!?\[!?\[|!\[)/.test(l)) { if (got.length) break; continue; }
    got.push(l);
  }
  return tidy(got.join(" "));
}

/** "- **Twoice** *(badge)* — Linux Audio. A voice changer … [Wiki](…)" in the project list of tutla.net/llms.txt. */
export function studioWords(text: string): Record<string, string> {
  const part = text.split(/^## Projects\s*$/m)[1]?.split(/^## /m)[0] ?? "";
  return Object.fromEntries([...part.matchAll(/^- \*\*(.+?)\*\*(?: \*\(.*?\)\*)? — [^.]{1,60}\. (.+)$/gm)].map(([, name, rest]) => [name, tidy(rest.replace(/ ?\[(Website|GitHub|Wiki)\]\([^)]*\)( · )?/g, ""))]));
}
