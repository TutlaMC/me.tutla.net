import Link from "next/link";
export default function NotFound() {
  return <main className="fallback">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/art/ui/dragon.webp" alt="" width={260} loading="lazy" />
    <h2>Here be dragons</h2><p>This page is off the edge of the map.</p><Link className="btn" href="/">Back to the scroll</Link></main>;
}
