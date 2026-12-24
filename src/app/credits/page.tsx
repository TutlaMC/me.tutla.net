import type { Metadata } from "next";
import Link from "next/link";
import CREDITS from "@/data/credits.json";
import "../scroll/scroll.css";

export const metadata: Metadata = { title: "Art credits" };
type Credit = { id: string; work: string; date: string; folio: string; by: string; url: string; licence: string };

export default function Credits() {
  const works = new Map<string, Credit & { n: number }>();
  for (const c of Object.values(CREDITS as Record<string, Credit>)) { const w = works.get(c.url); if (w) w.n++; else works.set(c.url, { ...c, n: 1 }); }
  const list = [...works.values()].sort((a, b) => a.work.localeCompare(b.work));
  return (
    <main className="scroll plainpage">
      <h1>Credits</h1>
      <p className="lead">Every figure here was cut from a real medieval picture. They come from the <a href="https://medieval.tutla.net">Tutla Medieval Asset Library</a>, and the source pictures from Wikimedia Commons.</p>
      <p className="links"><Link className="btn" href="/">Back to the map</Link></p>
      <div className="tablewrap"><table className="credits"><thead><tr><th>Work</th><th>Date</th><th>Folio</th><th>Pieces</th><th>Licence</th><th>Source</th></tr></thead><tbody>
        {list.map((c) => <tr key={c.url}><td>{c.work}</td><td>{c.date}</td><td>{c.folio}</td><td>{c.n}</td><td>{c.licence}</td><td><a href={c.url} rel="noopener noreferrer">Commons</a></td></tr>)}
      </tbody></table></div>
    </main>
  );
}
