/** A toy reading of Tusk: enough of the shape to play with, nothing like the real runtime. */
export type Act = { do: "say"; text: string } | { do: "walk"; dir: -1 | 1 } | { do: "bow" | "jump" | "spin" | "wait" } | { do: "summon"; what: string };
type Node = { k: "act"; act: (msg: string) => Act } | { k: "if"; test: (m: string) => boolean; yes: Node[]; no: Node[] } | { k: "loop"; n: number; body: Node[] };
export const SUMMONS = ["dragon", "snail", "rabbit", "owl", "fox", "griffin"];
export class ScriptError extends Error { line: number; constructor(line: number, m: string) { super(m); this.line = line; } }

export function parse(src: string): Node[] {
  const lines = src.split("\n").map((t, i) => ({ t: t.trim(), n: i + 1 })).filter((l) => l.t && !l.t.startsWith("#")); let i = 0;
  if (lines.length > 80) throw new ScriptError(80, "That is a long script. The scribe stops at 80 lines.");
  const str = (s: string, n: number) => { const m = s.match(/^"([^"]*)"/); if (!m) throw new ScriptError(n, 'Text goes in double quotes, like "hello".'); return m[1].slice(0, 90); };
  const block = (depth: number, top = false): { body: Node[]; ended: string } => {
    if (depth > 6) throw new ScriptError(lines[i]?.n ?? 1, "Too many blocks inside blocks."); const body: Node[] = [];
    while (i < lines.length) {
      const { t, n } = lines[i++], w = t.toLowerCase(); let m: RegExpMatchArray | null;
      if (w === "end" || w === "else") { if (top) throw new ScriptError(n, `This "${w}" does not close anything.`); return { body, ended: w }; }
      if (/^(send|say) /.test(w)) { const s = str(t.replace(/^\w+\s+/, ""), n); body.push({ k: "act", act: (msg) => ({ do: "say", text: s.replaceAll("{message}", msg) }) }); }
      else if ((m = w.match(/^walk (left|right)$/))) { const dir = m[1] === "left" ? -1 : 1; body.push({ k: "act", act: () => ({ do: "walk", dir }) }); }
      else if ((m = w.match(/^(bow|jump|spin|wait)$/))) { const d = m[1] as "bow"; body.push({ k: "act", act: () => ({ do: d }) }); }
      else if ((m = w.match(/^summon (?:a |an |the )?(\w+)$/))) { const what = m[1]; if (!SUMMONS.includes(what)) throw new ScriptError(n, `Nobody here can summon "${what}". Try ${SUMMONS.join(", ")}.`); body.push({ k: "act", act: () => ({ do: "summon", what }) }); }
      else if ((m = w.match(/^loop (\d+) times?$/))) { const b = block(depth + 1); if (b.ended !== "end") throw new ScriptError(n, 'This loop needs an "end".'); body.push({ k: "loop", n: Math.min(10, Number(m[1])), body: b.body }); }
      else if ((m = t.match(/^if message (is|contains) (".*)$/i))) {
        const v = str(m[2], n).toLowerCase(), has = m[1].toLowerCase() === "contains", a = block(depth + 1); let no: Node[] = [], e = a.ended; if (e === "else") { const b = block(depth + 1); no = b.body; e = b.ended; }
        if (e !== "end") throw new ScriptError(n, 'This "if" needs an "end".'); body.push({ k: "if", test: (q) => (has ? q.toLowerCase().includes(v) : q.toLowerCase().trim() === v), yes: a.body, no });
      } else throw new ScriptError(n, `The scribe cannot read "${t.slice(0, 40)}".`);
    }
    return { body, ended: "" };
  };
  if (!lines.length || !/^on event_message$/i.test(lines[0].t)) throw new ScriptError(lines[0]?.n ?? 1, 'Begin with "on event_message".');
  i = 1; const b = block(0); if (b.ended !== "end") throw new ScriptError(lines[lines.length - 1].n, 'The script needs a last "end".'); if (i < lines.length) throw new ScriptError(lines[i].n, "There is text after the last end.");
  return b.body;
}
export function run(body: Node[], msg: string): Act[] {
  const out: Act[] = []; const go = (ns: Node[]) => { for (const n of ns) { if (out.length >= 40) return; if (n.k === "act") out.push(n.act(msg)); else if (n.k === "if") go(n.test(msg) ? n.yes : n.no); else for (let k = 0; k < n.n; k++) go(n.body); } }; go(body); return out;
}
