"use client";
import { useEffect, useRef, useState } from "react";
import { TARGET, best, bust, roll, score } from "@/game/dice";
import { sound } from "@/game/audio";
import { collect, earn, finish, getSave, update, useSave } from "@/game/save";
import { Cut } from "../bits";

type Die = { v: number; held: boolean; k: number };
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const LINES = { start: "Sit down. First to two thousand.", bust: "Ha! Nothing. My turn.", mine: "Watch how it is done.", bank: "I will keep that.", foeBust: "Those dice are crooked. Your throw.", win: "Take your coins. And tell nobody.", lose: "The house thanks you for your custom.", good: "Lucky. Throw again if you dare." };
let key = 0;

export default function Tavern() {
  const save = useSave(), [phase, setPhase] = useState<"idle" | "roll" | "pick" | "foe" | "over">("idle"), [dice, setDice] = useState<Die[]>([]), [sel, setSel] = useState<number[]>([]), [turn, setTurn] = useState(0), [pts, setPts] = useState({ me: 0, foe: 0 }), [line, setLine] = useState(LINES.start), [stake, setStake] = useState(0);
  // Turns run across several awaits, so the true score lives in a ref.
  const tally = useRef({ me: 0, foe: 0 }), mark = (p: Partial<{ me: number; foe: number }>) => { tally.current = { ...tally.current, ...p }; setPts(tally.current); };
  const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const rest = (ms: number) => new Promise((r) => setTimeout(r, ms)), show = (r: number[]) => { setDice(r.map((v) => ({ v, held: false, k: ++key }))); setSel([]); sound.play("dice"); };
  const start = () => { const s = Math.min(20, getSave().coins); update((q) => ({ coins: q.coins - s })); setStake(s); mark({ me: 0, foe: 0 }); setLine(LINES.start); void throwDice(6, 0); };
  const throwDice = async (n: number, sofar: number) => { setTurn(sofar); setPhase("roll"); const r = roll(n); show(r); await rest(850); if (!alive.current) return; if (bust(r)) { setLine(LINES.bust); sound.play("lose"); setTurn(0); await rest(1500); if (alive.current) void foeTurn(); } else setPhase("pick"); };
  const picked = score(sel.map((i) => dice[i].v));
  const again = () => { const left = dice.length - sel.length; setLine(LINES.good); void throwDice(left || 6, turn + picked); };
  const bank = () => { const m = tally.current.me + turn + picked; mark({ me: m }); setTurn(0); sound.play("coin"); if (m >= TARGET) end(true); else void foeTurn(); };
  const foeTurn = async () => {
    const mine = tally.current.me; let theirs = tally.current.foe;
    setPhase("foe"); setLine(LINES.mine); let n = 6, run = 0;
    for (;;) {
      const r = roll(n); show(r); setTurn(run); await rest(1100); if (!alive.current) return; const b = best(r);
      if (!b.pts) { setLine(LINES.foeBust); setTurn(0); await rest(1300); break; }
      setSel(b.pick); run += b.pts; setTurn(run); n -= b.pick.length; if (!n) n = 6; await rest(1000); if (!alive.current) return;
      if (theirs + run >= TARGET || (run >= (mine > 1500 ? 500 : 300) && n < 5) || n <= 2) { theirs += run; mark({ foe: theirs }); setLine(LINES.bank); sound.play("coin"); await rest(1000); break; }
    }
    if (!alive.current) return; if (theirs >= TARGET) return end(false); void throwDice(6, 0);
  };
  const end = (won: boolean) => { setPhase("over"); setLine(won ? LINES.win : LINES.lose); if (won) { earn(stake * 2 + 10); update((s) => ({ wins: s.wins + 1 })); collect("items", "r_barrel|A barrel of the good ale"); finish("bones"); sound.play("cheer"); } else sound.play("lose"); };
  const busy = phase === "foe" || phase === "roll";
  return (
    <div className="tavern">
      <aside><Cut name="p_inn" h={190} eager /><p className="speech" key={line} role="status">{line}</p></aside>
      <div>
        <div className="scores"><p>You<b>{pts.me}</b></p><p>This turn<b>{turn + (phase === "pick" ? picked : 0)}</b></p><p>Innkeeper<b>{pts.foe}</b></p></div>
        <div className="board">{dice.length ? dice.map((d, i) => <button key={d.k} className={`die${sel.includes(i) ? " sel" : ""}`} style={{ ["--i" as string]: i }} disabled={phase !== "pick"} aria-pressed={sel.includes(i)} aria-label={`Die showing ${d.v}`} onClick={() => { sound.play("click"); setSel((s) => (s.includes(i) ? s.filter((q) => q !== i) : [...s, i])); }}>{Array.from({ length: 9 }, (_, p) => <i key={p} className={PIPS[d.v].includes(p) ? "on" : ""} />)}</button>) : <p>The dice are still in the cup.</p>}</div>
        <div className="links">{phase === "idle" || phase === "over" ? <button className="btn" onClick={start}>{phase === "over" ? "Play again" : `Sit down${save.coins ? `, stake ${Math.min(20, save.coins)} groschen` : ""}`}</button> : <><button className="btn" disabled={busy || !picked} onClick={again}>Keep these, throw again</button><button className="btn ghost" disabled={busy || !picked} onClick={bank}>Keep these and bank</button></>}</div>
        <p className="quiet rules">Choose dice that score, then bank or push your luck. A one is 100 and a five is 50. Three of a kind is a hundred times its face, three ones are 1000, and each extra die doubles it. Five in a row is 500 or 750, six in a row 1500. If nothing scores, you lose the turn.</p>
      </div>
    </div>
  );
}
