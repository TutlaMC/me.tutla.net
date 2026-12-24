/** The studio's history. tutla.net keeps the list; this reads the copy it publishes in llms.txt. */
export interface Moment { year: string; title: string; desc: string }
export const STORY_URL = "https://tutla.net/llms.txt";

/** Lines look like "- **May 2024** — May Progression 2024: The first …". Returns [] if the page is not what it was. */
export function parseStory(text: string): Moment[] {
  const part = text.split(/^## Studio Timeline\s*$/m)[1]?.split(/^## /m)[0] ?? "";
  return [...part.matchAll(/^- \*\*(.{1,60}?)\*\* — (.{1,120}?): (.{1,1200})$/gm)].slice(0, 30).map(([, year, title, desc]) => ({ year: year.trim(), title: title.trim(), desc: desc.trim() }));
}

const ART = ["p_farmer", "p_horn", "r_tower", "p_guard", "p_lord", "p_scribe", "r_horses", "rider", "r_ship"];
/** The last moment is always today, so the king keeps it. */
export const storyArt = (i: number, count: number) => (i === count - 1 ? "p_king" : ART[i % ART.length]);

/** Read on 24 December 2026, shown only while tutla.net cannot be reached. */
export const SAVED_STORY: Moment[] = [
  { year: "Pre 2023", title: "Early Works", desc: "Started with just TutlaMC working on side projects. HardPlayers was worked on during this period." },
  { year: "Early 2023", title: "Tutla Assistance Development", desc: "Tutla Assistance V1 was developed during this period. Ardtyss joined the team around the same time." },
  { year: "December 26, 2023", title: "Founded as a Studio", desc: "Tutla.net was registered. Community contributions started to come in." },
  { year: "May 2024", title: "May Progression 2024", desc: "The first May Progression Mega Project began. Tutla Shop, Blog, New Logo & more were released. This is where development sprung. The die was cast." },
  { year: "Late 2024", title: "Further Updates & Partnerships", desc: "The Studio continued development of Tutla Assistance. It saw the \"E-Event\" and release of Tutla Assistance V2 & a Dictionary Website (discontinued). Partnered with SpectageMC, MinecraftAFK & more." },
  { year: "Early 2025", title: "Tusan & MachiaOS Development", desc: "The Studio began works on its second mega-project, Tusk/Tusan which led to the development of the future Minecraft Server Software & more. We also entered the planning phase for MachiaOS." },
  { year: "May 2025", title: "May Progression 2025", desc: "The Studio released Tusk/Tusan. During the same time, we began works on the ecosystem." },
  { year: "Late 25 - Early 2026", title: "Minecraft Mods/Plugins Development", desc: "Post the progression, the studio focused on developing Minecraft Plugins & Mods. First releasing Manhunt+, LeaveBind!, LeaveThis GoBack! and begun works on Tums (Tusan based). The wiki was also released during this period." },
  { year: "May 2026", title: "May Progression 2026", desc: "The Summer of 2026 saw the release of TutlaClient, PvP+, CCSEditor, NoScreenShare, completly new Account system with OAuth & reinstation of the Blog." },
  { year: "2026", title: "Today", desc: "Building toward machiaOS 1.0, expanding the team, and shipping tools people actually want to use." },
];
