import "server-only";
import { SONGS, appleId } from "@/data/songs";

export interface Track { title: string; by: string; src: string; link?: string }

/** Finds where each preview is kept. A song that cannot be found is left out. */
export async function getTracks(): Promise<Track[]> {
  const all = await Promise.all(SONGS.map(async (s): Promise<Track | null> => {
    if (s.file) return { title: s.title, by: s.by, src: s.file };
    const a = appleId(s.apple); if (!a) return null;
    try {
      const res = await fetch(`https://itunes.apple.com/lookup?id=${a.id}&country=${a.shop}`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(2500), headers: { "User-Agent": "portfolio-site" } });
      const src = res.ok ? (await res.json())?.results?.[0]?.previewUrl : null;
      return typeof src === "string" && src.startsWith("https://audio-ssl.itunes.apple.com/") ? { title: s.title, by: s.by, src, link: s.apple } : null;
    } catch { return null; }
  }));
  return all.filter((t) => t !== null);
}
