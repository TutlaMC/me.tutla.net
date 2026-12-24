"use client";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { storyArt, type Moment } from "@/data/story";
import { Cut } from "./bits";

/**
 * The page holds still here while scrolling carries the story sideways, one moment after another. Then the page moves on.
 * The stylesheet makes the section tall and the scene sticky; this only turns the distance scrolled into a position.
 * Without scripts, with reduced motion, in print, or if a moment would not fit on the screen, it is an ordinary grid.
 */
export function Story({ story, children }: { story: Moment[]; children: ReactNode }) {
  const march = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null), road = useRef<HTMLDivElement>(null), track = useRef<HTMLOListElement>(null), drag = useRef<number | null>(null);
  useEffect(() => {
    const m = march.current!, s = scene.current!, r = road.current!, t = track.current!, still = matchMedia("(prefers-reduced-motion: reduce)"), items = [...t.children] as HTMLElement[]; let raf = 0;
    const move = () => {
      raf = 0; if (m.classList.contains("plain") || still.matches) return;
      const gone = -m.getBoundingClientRect().top / Math.max(1, m.offsetHeight - s.offsetHeight), p = Math.max(0, Math.min(1, gone / 0.95)); // the last moment rests a little before the page lets go
      const w = items[0].offsetWidth, room = Math.max(0, r.clientWidth - w), from = room * 0.3, to = room * 0.5 - (items.length - 1) * w, x = from + (to - from) * p;
      t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; items.forEach((li, i) => li.classList.toggle("in", !i || x + i * w < room * 0.96 + 1));
    };
    const ask = () => { raf ||= requestAnimationFrame(move); };
    const fit = () => { m.classList.remove("plain"); m.classList.add("live"); if (!still.matches && t.offsetHeight > r.clientHeight + 1) m.classList.add("plain"); if (m.classList.contains("plain") || still.matches) t.style.transform = ""; ask(); };
    // A sideways swipe on a trackpad moves the story too.
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && !m.classList.contains("plain") && !still.matches) { e.preventDefault(); scrollBy({ top: e.deltaX, behavior: "instant" }); } };
    fit(); void document.fonts.ready.then(fit); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", fit); still.addEventListener("change", fit); s.addEventListener("wheel", wheel, { passive: false });
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", fit); still.removeEventListener("change", fit); s.removeEventListener("wheel", wheel); };
  }, [story]);
  const pull = (e: PointerEvent) => { if (drag.current === null || march.current!.classList.contains("plain")) return; scrollBy({ top: drag.current - e.clientX, behavior: "instant" }); drag.current = e.clientX; }, drop = () => { drag.current = null; };
  return (
    <div className="march" ref={march} style={{ ["--n" as string]: story.length }}><div className="scene" ref={scene}>
      {children}
      <div className="road" ref={road} onPointerDown={(e) => { drag.current = e.clientX; }} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} onPointerLeave={drop}>
        <ol className="frieze" ref={track}>{story.map((t, i, l) => <li key={i}><p className="year">{t.year}</p><Cut name={storyArt(i, l.length)} h={120} /><div><h3>{t.title}</h3><p>{t.desc}</p></div></li>)}</ol>
      </div>
    </div></div>
  );
}
