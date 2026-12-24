"use client";
import { useSyncExternalStore } from "react";
import { MARGINALIA, QUESTS, REGIONS, RENAMED, type QuestId } from "@/data/realm";
import { sound } from "./audio";

/** Progress lives in this browser only. Nothing is sent anywhere. */
export interface Arms { division: number; a: number; b: number; charge: number; metal: number; name: string }
export interface Save {
  v: 1; map: 2; coins: number; seen: string[]; margins: string[]; quests: QuestId[]; doors: string[]; pairs: string[]; camps: string[]; relics: string[];
  trail: number[]; pins: { id: string; x: number; z: number }[]; arms: Arms; items: string[]; pos?: [number, number]; started: boolean; ending: boolean; wins: number;
}
const FRESH: Save = { v: 1, map: 2, coins: 20, seen: [], margins: [], quests: [], doors: [], pairs: [], camps: [], relics: [], trail: [], pins: [], arms: { division: 1, a: 0, b: 4, charge: 0, metal: 4, name: "A Nameless Rider" }, items: [], started: false, ending: false, wins: 0 };
const KEY = "tutla-realm";
let state: Save = FRESH, loaded = false;
const subs = new Set<() => void>();
export type Toast = { id: number; title: string; text?: string; art?: string };
let toasts: Toast[] = [], tid = 0; const tsubs = new Set<() => void>();

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string").slice(0, 200) : []);
const int = (v: unknown, max: number, d: number) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : d);
function load() {
  if (loaded || typeof window === "undefined") return; loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (!raw || raw.v !== 1) return;
    // Treat stored data as untrusted: keep only the shapes we expect.
    const a = raw.arms ?? {}, old = raw.map !== 2; // places have moved since the first map, so its tracks no longer fit
    state = { ...FRESH, coins: int(raw.coins, 1e6, 20), wins: int(raw.wins, 1e6, 0), started: raw.started === true, ending: raw.ending === true,
      seen: [...new Set(strings(raw.seen).map((s) => RENAMED[s] ?? s))], margins: strings(raw.margins), doors: strings(raw.doors), pairs: strings(raw.pairs), camps: strings(raw.camps), relics: strings(raw.relics), items: strings(raw.items),
      quests: strings(raw.quests).filter((q) => QUESTS.some((k) => k.id === q)) as QuestId[],
      trail: !old && Array.isArray(raw.trail) ? raw.trail.filter((n: unknown) => typeof n === "number" && Number.isFinite(n)).slice(0, 1600) : [],
      pins: !old && Array.isArray(raw.pins) ? raw.pins.filter((p: { x?: unknown; z?: unknown; id?: unknown }) => p && Number.isFinite(p.x) && Number.isFinite(p.z) && typeof p.id === "string").slice(0, 12) : [],
      pos: !old && Array.isArray(raw.pos) && raw.pos.length === 2 && raw.pos.every(Number.isFinite) ? raw.pos : undefined,
      arms: { division: int(a.division, 9, 1), a: int(a.a, 6, 0), b: int(a.b, 6, 4), charge: int(a.charge, 9, 0), metal: int(a.metal, 6, 4), name: typeof a.name === "string" ? a.name.slice(0, 32) : FRESH.arms.name } };
    if (state.trail.length % 2) state.trail = state.trail.slice(0, -1);
  } catch { /* unreadable save: start afresh */ }
}
export const getSave = () => { load(); return state; };
let timer = 0;
export function update(patch: Partial<Save> | ((s: Save) => Partial<Save>)) {
  load(); state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) }; subs.forEach((f) => f());
  clearTimeout(timer); timer = window.setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ } }, 300);
}
export function resetSave() { state = { ...FRESH }; try { localStorage.removeItem(KEY); } catch { /* blocked */ } subs.forEach((f) => f()); }
export const useSave = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, getSave, () => FRESH);

export function toast(title: string, text?: string, art?: string) { const t = { id: ++tid, title, text, art }; toasts = [...toasts.slice(-2), t]; tsubs.forEach((f) => f()); setTimeout(() => { toasts = toasts.filter((q) => q.id !== t.id); tsubs.forEach((f) => f()); }, 5200); }
const NONE: Toast[] = [];
export const useToasts = () => useSyncExternalStore((f) => { tsubs.add(f); return () => tsubs.delete(f); }, () => toasts, () => NONE);

export function earn(n: number) { if (n) { update((s) => ({ coins: Math.max(0, s.coins + n) })); sound.play("coin"); } }
export function finish(id: QuestId) {
  if (getSave().quests.includes(id)) return; const q = QUESTS.find((k) => k.id === id)!;
  update((s) => ({ quests: [...s.quests, id] })); earn(q.reward); sound.play("win"); toast(`Quest done: ${q.name}`, `${q.reward} groschen for your trouble.`, "r_crown");
}
/** Adds to one of the lists and returns the new length. */
export function collect(key: "seen" | "margins" | "doors" | "pairs" | "camps" | "relics" | "items", id: string) {
  if (!getSave()[key].includes(id)) update((s) => ({ [key]: [...s[key], id] }));
  const s = getSave();
  if (REGIONS.every((r) => s.seen.includes(r.id))) finish("roads");
  if (s.margins.length >= MARGINALIA.length) finish("margins");
  if (s.doors.length >= 6) finish("doors"); if (s.pairs.length >= 3) finish("iron"); if (s.relics.length >= 4) finish("relics");
  return s[key].length;
}
export const reputation = (s: Save) => s.quests.length * 10 + s.seen.filter((id) => !id.includes("-")).length + s.margins.length * 3 + s.wins * 2;
export const rank = (s: Save) => { const r = reputation(s); return r > 150 ? "Legend of the realm" : r > 100 ? "Peer of the realm" : r > 60 ? "Knight" : r > 30 ? "Squire" : r > 10 ? "Pilgrim" : "Stranger"; };
