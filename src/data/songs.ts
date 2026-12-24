export interface Song {
  title: string; by: string;
  /** The song's link on Apple Music (Share, Copy Link). Its official 30 second preview is what plays. */
  apple?: string;
  /** Or a recording of your own, or one you have a licence for, in public/music: "/music/name.mp3". */
  file?: string;
}

/** The playlist. The cloud plays these one after another, round and round. */
export const SONGS: Song[] = [
  { title: "Let It Happen", by: "Tame Impala", apple: "https://music.apple.com/us/album/let-it-happen/1440838039?i=1440838060" },
  { title: "Sweater Weather", by: "The Neighbourhood", apple: "https://music.apple.com/us/album/sweater-weather/635016635?i=635016640" },
];

/** The song's number in an Apple Music link, and the shop it is from. */
export function appleId(link = "") {
  const m = link.match(/^https:\/\/music\.apple\.com\/([a-z]{2})\/(?:album\/[^?]+\?(?:.*&)?i=|song\/(?:[^/?]+\/)?)(\d+)/);
  return m ? { shop: m[1], id: m[2] } : null;
}
