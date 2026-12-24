"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Track } from "@/lib/songs";
import { Cut } from "./bits";

const NARROW = "(max-width:760px)", onNarrow = (f: () => void) => { const m = matchMedia(NARROW); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
const ICON = { play: "M7 4v16l13-8z", pause: "M6 4h4v16H6zM14 4h4v16h-4z", next: "M5 4v16l10-8zM16 4h3v16h-3z", out: "M8.5 4l8 8-8 8-2.2-2.2L12 12 6.3 6.2z", in: "M15.5 4l-8 8 8 8 2.2-2.2L12 12l5.7-5.8z" };
const Icon = ({ d }: { d: keyof typeof ICON }) => <svg viewBox="0 0 24 24" aria-hidden><path d={ICON[d]} /></svg>;

/** One cloud that plays the songs in turn. It can be pushed off the edge of the screen, and keeps playing there. */
export function Music({ tracks }: { tracks: Track[] }) {
  const narrow = useSyncExternalStore(onNarrow, () => matchMedia(NARROW).matches, () => false);
  const [i, setI] = useState(0), [on, setOn] = useState(false), [moved, setMoved] = useState<boolean | null>(null), audio = useRef<HTMLAudioElement>(null), out = moved ?? narrow, t = tracks[i];
  useEffect(() => {
    const a = audio.current; if (!a) return; if (!on) { a.pause(); return; }
    let left = false; a.volume = 0.5; a.play().catch(() => { if (!left) setOn(false); }); return () => { left = true; };
  }, [on, i]);
  if (!t) return null;
  // With a single song, going on means starting it again.
  const next = () => { if (tracks.length > 1) setI((i + 1) % tracks.length); else if (audio.current) { audio.current.currentTime = 0; if (on) void audio.current.play(); } };
  return (
    <aside className={`music${out ? " out" : ""}${on ? " on" : ""}`} aria-label="Music">
      <audio ref={audio} src={t.src} preload="none" onEnded={next} onError={() => setOn(false)} />
      <Cut name="cloud" h={160} />
      <div className="tune" inert={out}>
        <a href={t.link} target="_blank" rel="noopener noreferrer"><b>{t.title}</b><span>{t.by}</span>{t.link && <small>Apple Music</small>}</a>
        <div><button aria-label={on ? "Pause" : "Play"} onClick={() => setOn(!on)}><Icon d={on ? "pause" : "play"} /></button><button aria-label="Next song" onClick={next}><Icon d="next" /></button></div>
      </div>
      <button className="push" aria-expanded={!out} aria-label={out ? "Bring the music cloud in" : "Move the music cloud away"} onClick={() => setMoved(!out)}><Icon d={out ? "in" : "out"} /></button>
    </aside>
  );
}
