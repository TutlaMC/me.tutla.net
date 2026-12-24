/** Everything the realm knows. The 3D world, the menus and the plain scroll all read from here. */

export type RegionId = "keep" | "scriptorium" | "tourney" | "city" | "forge" | "outlands" | "hall" | "tavern" | "ravens";

export interface Region {
  id: RegionId; name: string; kind: string; art: string;
  x: number; z: number; size: number;
  blurb: string; toy: string;
}

export interface Project {
  id: string; name: string; region: RegionId; kind: string; art: string;
  x: number; z: number; size?: number;
  desc: string; tech: string[];
  url?: string; repo?: string; wiki?: string;
  modrinth?: string; github?: string;
  status?: "ruin" | "fork" | "retired";
  /** Used by the joust: how a project rides. */
  tilt?: { motto: string; nerve: number; field: string; charge: string };
}

export const WORLD = { w: 240, h: 160 };

export const REGIONS: Region[] = [
  { id: "keep", name: "The Keep", kind: "About", art: "keep", x: 0, z: -4, size: 11,
    blurb: "Seat of the keeper of this realm. The keeper's book lies open in the solar, a long tapestry hangs in the hall, and the chests hold years of service.", toy: "Turn the book, walk the tapestry" },
  { id: "scriptorium", name: "The Scriptorium", kind: "Languages", art: "scriptorium", x: -58, z: -36, size: 10,
    blurb: "A house of scribes in the northern woods, where new languages are written, argued over and taught to machines.", toy: "Write a script for the scribe" },
  { id: "tourney", name: "Tournament Grounds", kind: "Minecraft", art: "tourney", x: 56, z: 6, size: 8,
    blurb: "Every mod and plugin keeps a pavilion here, and each one will ride under your colours.", toy: "Ride a joust" },
  { id: "city", name: "Free City of Tutla", kind: "Websites", art: "city", x: 14, z: 40, size: 11,
    blurb: "A port town with a door for every tutla.net address. Some houses have fallen in. Nobody has got round to them.", toy: "Knock on the doors" },
  { id: "forge", name: "The Forge", kind: "Tools and skills", art: "forge", x: 62, z: -46, size: 11,
    blurb: "High in the mountains, where bots, an operating system and the rest of the heavy work are hammered out.", toy: "Strike two skills together" },
  { id: "outlands", name: "The Outlands", kind: "Personal repos", art: "outlands", x: -72, z: 26, size: 7,
    blurb: "Rough country in the west. Experiments, forks and abandoned camps, best searched by torchlight.", toy: "Search the dark with a torch" },
  { id: "hall", name: "Hall of Accolades", kind: "Accolades", art: "hall", x: 6, z: -54, size: 11,
    blurb: "A great hall on the northern cliffs, hung with banners. Lift the relics off their plinths and look them over.", toy: "Walk the hall" },
  { id: "tavern", name: "The Idle Loop", kind: "Tavern", art: "tavern", x: -30, z: 13, size: 6.5,
    blurb: "The crossroads inn. The innkeeper plays dice and does not like to lose.", toy: "Throw dice for groschen" },
  { id: "ravens", name: "The Raven Post", kind: "Contact", art: "dovecote", x: 42, z: 30, size: 7,
    blurb: "Ravens leave here for every corner of the known internet.", toy: "Send word" },
];

const gh = (r: string) => `https://github.com/${r}`;
const mr = (s: string, t = "mod") => `https://modrinth.com/${t}/${s}`;
const wiki = (s: string) => `https://wiki.tutla.net/${s}`;

export const PROJECTS: Project[] = [
  // Scriptorium
  { id: "tusan", name: "Tusan", region: "scriptorium", kind: "Language framework", art: "cat3", x: -70, z: -44, size: 6,
    desc: "A library for creating programming languages, compilers and translators. Tusk and Tums are both built on its ideas.", tech: ["Python", "Java"], repo: gh("Tutla-Studios/tusan"), wiki: wiki("tusan"), github: "Tutla-Studios/tusan" },
  { id: "tusk", name: "Tusk", region: "scriptorium", kind: "Discord bot language", art: "cat1", x: -48, z: -46, size: 6,
    desc: "A free, open source language for Discord bots that reads like English. Write a script, run it yourself or host it on TuskCord.", tech: ["Python", "Tusan", "Discord"], url: "https://tusk.tutla.net", repo: gh("Tutla-Studios/Tusk"), wiki: wiki("tusk"), github: "Tutla-Studios/Tusk" },
  { id: "tums", name: "Tums", region: "scriptorium", kind: "Minecraft scripting", art: "cat2", x: -66, z: -26, size: 6,
    desc: "Write Minecraft mods in a small English-like language. Runs on Fabric, NeoForge and Spigot or Paper, with no Java needed.", tech: ["Java", "Tusan", "Minecraft"], url: mr("tums"), repo: gh("Tutla-Studios/tums"), wiki: wiki("tums"), modrinth: "tums", github: "Tutla-Studios/tums" },
  { id: "ctml", name: "CTML", region: "scriptorium", kind: "Minecraft UI", art: "cat4", x: -46, z: -25, size: 6,
    desc: "CraftyTML: screens, HUDs and holograms for Minecraft, written as HTML instead of Java. Inspired by ImproperUI.", tech: ["Java", "Minecraft"], url: mr("ctml"), repo: gh("Tutla-Studios/ctml"), wiki: wiki("ctml"), modrinth: "ctml", github: "Tutla-Studios/ctml" },

  // Tournament Grounds
  { id: "manhunt", name: "Manhunt+", region: "tourney", kind: "Plugin", art: "tent2", x: 48, z: -5, size: 6,
    desc: "The studio's most downloaded work: a manhunt plugin with compass tracking across dimensions, custom twists and loot.", tech: ["Java", "Paper", "Minecraft"], url: mr("manhunt-plus", "plugin"), repo: gh("Tutla-Studios/manhunt-plus"), modrinth: "manhunt-plus", github: "Tutla-Studios/manhunt-plus",
    tilt: { motto: "I will find you", nerve: 9, field: "#9e2f28", charge: "#e8c765" } },
  { id: "leavethis", name: "Leave This, GoBack!", region: "tourney", kind: "Mod", art: "tent3", x: 66, z: -4, size: 5,
    desc: "Press a hotbar slot twice and you return to the one before. Made for attribute swapping and quick tool changes.", tech: ["Java", "Fabric", "Minecraft"], url: mr("leave-this-go-back"), repo: gh("Tutla-Studios/LeaveThisGoBack"), modrinth: "leave-this-go-back",
    tilt: { motto: "There and back", nerve: 8, field: "#24408e", charge: "#f3efe4" } },
  { id: "pvpplus", name: "PvP+", region: "tourney", kind: "Plugin", art: "tent2", x: 70, z: 5, size: 5.5,
    desc: "Duels, parties, matchmaking, spectating, kits and arenas that regenerate after the fight.", tech: ["Java", "Paper", "Minecraft"], url: mr("pvp-plus-plugin", "plugin"), repo: gh("Tutla-Studios/PvP-Plus"), modrinth: "pvp-plus-plugin",
    tilt: { motto: "Best of three", nerve: 8, field: "#2d6848", charge: "#e8c765" } },
  { id: "leavebind", name: "LeaveBind!", region: "tourney", kind: "Mod", art: "tent4", x: 72, z: 14, size: 4.5,
    desc: "Leave a server with a keybind. That is all it does, and people keep downloading it.", tech: ["Java", "Fabric", "Minecraft"], url: mr("leavebind"), repo: gh("Tutla-Studios/leavebind"), modrinth: "leavebind", github: "Tutla-Studios/leavebind",
    tilt: { motto: "Not today", nerve: 6, field: "#e8c765", charge: "#2a1c10" } },
  { id: "client", name: "Tutla Client", region: "tourney", kind: "Client mod", art: "tent3", x: 62, z: 18, size: 5,
    desc: "Utility keybinds, fullbright, rendering improvements and PvP tools behind a clean in-game menu.", tech: ["Java", "Fabric", "Minecraft"], url: mr("tutla-client"), repo: gh("Tutla-Studios/TutlaClient"), modrinth: "tutla-client", github: "Tutla-Studios/TutlaClient",
    tilt: { motto: "Light in dark places", nerve: 7, field: "#5a3576", charge: "#e8c765" } },
  { id: "spoofer", name: "Spoofer+", region: "tourney", kind: "Mod", art: "tent4", x: 50, z: 18, size: 4.5,
    desc: "Hides your mod list and changes what the F3 screen says about you.", tech: ["Java", "Fabric", "Minecraft"], url: mr("spoofer-plus"), repo: gh("Tutla-Studios/spoofer-plus"), modrinth: "spoofer-plus",
    tilt: { motto: "I was never here", nerve: 6, field: "#2a2620", charge: "#f3efe4" } },
  { id: "noscreenshare", name: "No Screen Share", region: "tourney", kind: "Mod", art: "tent4", x: 42, z: 12, size: 4.5,
    desc: "Keeps your HUDs out of a screen share.", tech: ["Java", "Fabric", "Minecraft"], url: mr("noscreenshare"), modrinth: "noscreenshare",
    tilt: { motto: "Nothing to see", nerve: 5, field: "#6b6a62", charge: "#9e2f28" } },
  { id: "ccsmod", name: "CCS Editor mod", region: "tourney", kind: "Mod", art: "tent4", x: 43, z: 3, size: 4.5,
    desc: "The ClickCrystals script node editor, inside the game.", tech: ["Java", "Fabric", "Minecraft"], url: mr("ccs-editor"), modrinth: "ccs-editor",
    tilt: { motto: "Node by node", nerve: 6, field: "#2b7f8c", charge: "#f3efe4" } },
  { id: "donate", name: "Donate", region: "tourney", kind: "Plugin", art: "tent4", x: 78, z: -2, size: 4.5,
    desc: "A small plugin that shows your server's donation link in a well formatted message.", tech: ["Java", "Paper", "Minecraft"], url: mr("donate", "plugin"), repo: gh("Tutla-Studios/Donate"), modrinth: "donate",
    tilt: { motto: "Alms, please", nerve: 4, field: "#e8c765", charge: "#2d6848" } },
  { id: "hardplayers", name: "HardPlayers", region: "tourney", kind: "Mod", art: "ruin4", x: 80, z: 9, size: 4.5, status: "retired",
    desc: "A custom player mod from before the studio was founded. Discontinued.", tech: ["Java", "Fabric", "Minecraft"], url: mr("hardplayers"), modrinth: "hardplayers",
    tilt: { motto: "Once more", nerve: 5, field: "#6b3a20", charge: "#e8c765" } },
  { id: "playerhider", name: "Server Player Hider", region: "tourney", kind: "Mod, forked", art: "tent4", x: 58, z: -8, size: 4.5, status: "fork",
    desc: "Hides chosen players on a server with commands. A fork, kept up to date.", tech: ["Java", "Minecraft"], url: mr("server-player-hider"), repo: gh("TutlaMC/PlayerHider"), modrinth: "server-player-hider",
    tilt: { motto: "Who?", nerve: 4, field: "#24408e", charge: "#6b6a62" } },

  // Free City
  { id: "home", name: "tutla.net", region: "city", kind: "Studio site", art: "house9", x: 5, z: 33, size: 7,
    desc: "The front gate of Tutla Studios: projects, blog and the people behind them.", tech: ["TypeScript", "Next.js", "Tailwind CSS", "PostgreSQL"], url: "https://tutla.net" },
  { id: "medieval", name: "Medieval Asset Library", region: "city", kind: "Open library", art: "house7", x: 24, z: 32, size: 7,
    desc: "9,094 transparent cutouts from real manuscripts, free to use. Every figure in this realm came out of it.", tech: ["Python", "Docker"], url: "https://medieval.tutla.net", repo: gh("Tutla-Studios/medieval-manuscript-assets"), github: "Tutla-Studios/medieval-manuscript-assets" },
  { id: "riddance", name: "Riddance", region: "city", kind: "Daily game", art: "tower3", x: 33, z: 38, size: 6.5,
    desc: "A free murder mystery every day. Read the evidence, question the suspects and name the killer.", tech: ["TypeScript", "React", "Vite", "Tailwind CSS", "PostgreSQL"], url: "https://riddance.tutla.net" },
  { id: "tuskcord", name: "TuskCord", region: "city", kind: "Bot hosting", art: "house5", x: -4, z: 38, size: 6,
    desc: "Build a Discord bot with code or a no-code builder, then host it for free. Each bot runs in its own locked-down sandbox.", tech: ["TypeScript", "Discord", "Tusan", "Docker"], url: "https://tuskcord.tutla.net" },
  { id: "wiki", name: "Tutla Wiki", region: "city", kind: "Documentation", art: "house4", x: 2, z: 46, size: 6,
    desc: "Documentation for the studio's plugins, mods, apps and libraries. Open source and community driven.", tech: ["TypeScript", "Next.js", "Tailwind CSS"], url: "https://wiki.tutla.net", repo: gh("Tutla-Studios/wiki.tutla.net") },
  { id: "ccs", name: "CCS Node Editor", region: "city", kind: "Visual editor", art: "house2", x: 27, z: 45, size: 5.5,
    desc: "Build ClickCrystals scripts by dragging nodes, edit them with highlighting, or have them generated.", tech: ["TypeScript", "React", "Vite", "Tailwind CSS", "Minecraft"], url: "https://ccs.tutla.net" },
  { id: "assistantweb", name: "Assistant dashboard", region: "city", kind: "Web dashboard", art: "house1", x: -10, z: 46, size: 5.5,
    desc: "Where server owners set up the Tutla Assistant bot.", tech: ["TypeScript", "Discord"], url: "https://assistant.tutla.net" },
  { id: "account", name: "Tutla Account", region: "city", kind: "Accounts and OAuth", art: "tower1", x: 20, z: 49, size: 6,
    desc: "One account for everything, and an OAuth 2.0 provider that other apps can sign in with.", tech: ["TypeScript", "PostgreSQL"], url: "https://account.tutla.net" },
  { id: "tracker", name: "Tracker", region: "city", kind: "Bugs and ideas", art: "house3", x: 37, z: 46, size: 5,
    desc: "Report bugs, share ideas and follow what the studio is building.", tech: ["TypeScript"], url: "https://tracker.tutla.net" },
  { id: "tools", name: "Tutla Tools", region: "city", kind: "Odds and ends", art: "house6", x: 11, z: 50, size: 5.5,
    desc: "A drawer of small web tools.", tech: ["TypeScript", "Next.js"], url: "https://tools.tutla.net", repo: gh("Tutla-Studios/tools.tutla.net") },
  { id: "discord", name: "Discord", region: "city", kind: "Community", art: "gate", x: 14, z: 30, size: 5,
    desc: "The town square. Come and say hello.", tech: ["Discord"], url: "https://discord.tutla.net" },
  { id: "blog", name: "Old blog", region: "city", kind: "Fallen house", art: "ruin5", x: -16, z: 40, size: 5, status: "ruin",
    desc: "The first home of the blog, now closed. Posts live on tutla.net.", tech: ["TypeScript", "Next.js"], url: undefined },
  { id: "api", name: "Tutla API", region: "city", kind: "Fallen house", art: "ruin1", x: -14, z: 50, size: 5, status: "ruin",
    desc: "The studio's old API. The account service took over its work.", tech: ["Python", "PostgreSQL"] },
  { id: "roast", name: "Roast DB", region: "city", kind: "Fallen house", art: "ruin2", x: 43, z: 40, size: 5, status: "ruin",
    desc: "A small database of roasts, built to use on friends. Offline, but the source survives.", tech: ["TypeScript", "Next.js", "PostgreSQL"], repo: gh("Tutla-Studios/roast.tutla.net") },
  { id: "osint", name: "OSINT list", region: "city", kind: "Fallen house", art: "ruin3", x: 45, z: 49, size: 5, status: "ruin",
    desc: "A list of open-source intelligence tools. Offline, source still up.", tech: ["HTML"], repo: gh("Tutla-Studios/osint.tutla.net") },

  // Forge
  { id: "assistant", name: "Tutla Assistant", region: "forge", kind: "Discord bot", art: "her1", x: 49, z: -40, size: 6,
    desc: "A free, open source Discord bot: tickets, applications, levels, moderation, giveaways and image editing.", tech: ["Python", "Discord"], url: "https://assistant.tutla.net", repo: gh("Tutla-Studios/tutla-assistant"), github: "Tutla-Studios/tutla-assistant" },
  { id: "machia", name: "MachiaOS", region: "forge", kind: "Linux distribution", art: "her2", x: 74, z: -38, size: 6,
    desc: "An Arch-based distribution for programmers and gamers who are tired of setting things up. In development.", tech: ["Linux", "Bash"] },
  { id: "twoice", name: "Twoice", region: "forge", kind: "Linux audio", art: "her3", x: 77, z: -52, size: 6,
    desc: "A voice changer and soundboard built natively for Linux, with no Wine involved.", tech: ["C++", "Linux"] },
  { id: "design", name: "Tutla Design", region: "forge", kind: "Design system", art: "tower2", x: 50, z: -53, size: 5.5,
    desc: "The design tokens and components shared by most of the studio's sites.", tech: ["TypeScript", "React"], repo: gh("Tutla-Studios/tutla-design"), github: "Tutla-Studios/tutla-design" },
  { id: "wimp", name: "WIMP", region: "forge", kind: "Package manager", art: "tent4", x: 63, z: -34, size: 4.5,
    desc: "The package manager for Tusk, and its official packages.", tech: ["Python", "Tusan"], repo: gh("Tutla-Studios/wimp-packages") },

  // Outlands
  { id: "warroom", name: "War Room 1936", region: "outlands", kind: "Interactive map", art: "tent2", x: -62, z: 20, size: 5,
    desc: "An interactive war map and control room for a crisis committee, made to run on one laptop without internet.", tech: ["TypeScript", "React", "Vite"], repo: gh("TutlaMC/almun-hcc"), github: "TutlaMC/almun-hcc" },
  { id: "trueclient", name: "TrueClient", region: "outlands", kind: "Minecraft launcher", art: "tent3", x: -82, z: 18, size: 5,
    desc: "A custom Minecraft launcher for the desktop.", tech: ["TypeScript", "React", "Electron", "Vite", "Minecraft"], repo: gh("TutlaMC/trueclient"), github: "TutlaMC/trueclient" },
  { id: "gonzaga", name: "gonzagamod", region: "outlands", kind: "Server mod", art: "tent4", x: -86, z: 30, size: 4.5,
    desc: "A mod for one private server. Its own README sends you to Manhunt+ instead.", tech: ["Java", "Minecraft"], repo: gh("TutlaMC/gonzagamod") },
  { id: "genz", name: "Gen Z Dictionary", region: "outlands", kind: "Website", art: "tent4", x: -64, z: 35, size: 4.5,
    desc: "A dictionary for words your parents ask about.", tech: ["JavaScript"], url: "https://genz-dictionary-amber.vercel.app", repo: gh("TutlaMC/genz-dictionary") },
  { id: "chat", name: "ChatApp", region: "outlands", kind: "Desktop app", art: "tent4", x: -78, z: 38, size: 4.5,
    desc: "A basic chat app in Python, with a server and a client.", tech: ["Python"], repo: gh("TutlaMC/ChatApp") },
  { id: "ccdesktop", name: "ClickCrystals Desktop", region: "outlands", kind: "Abandoned camp", art: "ruin4", x: -92, z: 23, size: 4.5, status: "retired",
    desc: "A script editor and manager for ClickCrystals. Abandoned once the official site could do the same.", tech: ["Python", "HTML"], repo: gh("TutlaMC/ClickCrystalsDesktopApp"), github: "TutlaMC/ClickCrystalsDesktopApp" },
  { id: "ccfork", name: "ClickCrystals", region: "outlands", kind: "Fork", art: "tent4", x: -56, z: 28, size: 4.5, status: "fork",
    desc: "Forks of the ClickCrystals mod and its website, a project led by others.", tech: ["Java", "TypeScript", "Minecraft"], repo: gh("TutlaMC/ClickCrystals") },
  { id: "forks", name: "Borrowed tools", region: "outlands", kind: "Forks", art: "tent4", x: -70, z: 44, size: 4.5, status: "fork",
    desc: "Forks of ImproperUI, Effortless and Vencord. Other people's work, borrowed and studied.", tech: ["Java", "TypeScript"], repo: "https://github.com/TutlaMC?tab=repositories&type=fork" },
];

/** Skills for the anvil in the Forge. Each one here appears in at least one project's `tech`. */
export const SKILLS: { name: string; group: string }[] = [
  ...["Java", "Python", "TypeScript", "JavaScript", "C++", "Bash", "HTML"].map((name) => ({ name, group: "Languages" })),
  ...["React", "Next.js", "Vite", "Tailwind CSS", "Electron", "Fabric", "Paper", "Tusan"].map((name) => ({ name, group: "Frameworks" })),
  ...["PostgreSQL", "Docker", "Linux", "Discord", "Minecraft"].map((name) => ({ name, group: "Ground worked" })),
];

/** What I do, most important first. */
export const CRAFTS = [
  { name: "Coding", art: "p_smith", note: "Mods, bots, websites, and languages to write them in." },
  { name: "Video editing", art: "p_horn", note: "Cutting footage until it says something." },
  { name: "Photography and colour grading", art: "sun", note: "Catching the light, then correcting it." },
  { name: "Public speaking and debate", art: "p_lord", note: "Model UN committees. The record hangs in the Hall of Accolades." },
  { name: "3D art and modelling", art: "tower2", note: "Shapes with a back as well as a front." },
  { name: "Administration and management", art: "p_guard", note: "Teams, bots and rules for communities of up to 120,000. See the years of service." },
];

/** The full list of skills. Add to any list and it shows up in the Keep and on the scroll. */
export const SKILL_ROLL: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "Lua", "Bash", "C", "C++"] },
  { group: "Web development", items: ["HTML", "CSS", "React", "Next.js", "Vite", "Node.js", "Express", "FastAPI", "Tailwind CSS", "Bootstrap", "Three.js", "Docusaurus"] },
  { group: "Minecraft and games", items: ["Paper", "Spigot", "Bukkit", "Fabric", "NeoForge", "Roblox Studio"] },
  { group: "Apps, bots and languages", items: ["React Native", "Electron", "discord.py", "Tusan"] },
  { group: "Data", items: ["PostgreSQL", "Prisma", "SQLAlchemy", "Redis"] },
  { group: "Ethical hacking", items: ["Computer hacking", "Network hacking", "Website hacking"] },
  { group: "Computing", items: ["Server management", "Virtual machines", "Linux", "Docker"] },
  { group: "Management", items: ["Bot development", "Staff and moderation", "Server management", "Partnership management"] },
];

export const COURSES = [
  { name: "Ethical Hacking", by: "zSecurity", art: "r_key", desc: "Backdoors, website exploitation, DNS spoofing and cloud servers, studied to find weaknesses before somebody else does. Works through more than 30 tools on Kali Linux.", tools: ["Kali Linux", "Metasploit", "Aircrack-ng", "SQLmap"] },
  { name: "Data, Data, Everywhere", by: "Google", art: "owl", desc: "The foundations of data analytics: analytical thinking, and what a data analyst does in different jobs.", tools: ["Spreadsheets", "Query languages", "Data visualisation"] },
];

/** Communities served. `members` and `months` are approximate and only used for sorting and the banners. */
export interface Service { name: string; role: string; desc: string; months: number; time: string; members?: number; promoted?: number; now?: boolean }
export const SERVICE: Service[] = [
  { name: "Tyler Vitelli's Discord", role: "Developer", desc: "Managed the bots, rewrote the rules and moderated members.", months: 6, time: "6 months", members: 120000, promoted: 2 },
  { name: "ClickCrystals", role: "Moderator", desc: "Gives support and works on development.", months: 36, time: "3+ years", members: 10000, promoted: 1, now: true },
  { name: "Partner management", role: "Partner Manager", desc: "Arranged partnerships for about ten servers, with 400,000 members between them.", months: 4, time: "4 months in all", members: 400000 },
  { name: "Winter Rewards", role: "High Staff", desc: "On the senior team while the server was at its peak.", months: 6, time: "About 6 months", promoted: 4 },
  { name: "Official 1.9+ Minecraft Meme PvP Tierlist", role: "Developer and LT3 Tester", desc: "Set up the Discord server, managed its systems and tier tested players.", months: 12, time: "1 year", members: 200, promoted: 2 },
  { name: "/profilepicture", role: "Staff", desc: "A Discord community for profile pictures.", months: 6, time: "About 6 months" },
  { name: "Xerox Company", role: "Development team", desc: "A Discord server. No photocopiers were involved.", months: 2, time: "About 2 months", promoted: 2 },
  { name: "Goofy Panda Server", role: "Helper", desc: "A small Discord community for profile pictures.", months: 2, time: "2 months", members: 60 },
];

/**
 * Model UN record, shown as a council chamber in the Hall of Accolades and as a list on the scroll.
 * To add a conference, add an entry. The chamber seats it and adds chairs when it needs them.
 * Only `conference`, `year` and `committee` are required.
 */
export interface Mun { conference: string; year: number; committee: string; short?: string; portfolio?: string; award?: string; role?: string; note?: string; url?: string }
export const MUNS: Mun[] = [
  { conference: "IIMUN", year: 2026, committee: "UN Women", short: "UNW", award: "High Commendation" },
];

/** From the studio's own history on tutla.net/about. */
export const TIMELINE = [
  { year: "Before 2023", title: "Early works", art: "p_farmer", desc: "TutlaMC works alone on side projects. HardPlayers dates from these years." },
  { year: "Early 2023", title: "The first bot", art: "p_horn", desc: "Tutla Assistance V1 is written, and Ardtyss joins." },
  { year: "26 December 2023", title: "A studio is founded", art: "r_tower", desc: "tutla.net is registered, and the first community contributions arrive." },
  { year: "May 2024", title: "First May Progression", art: "p_guard", desc: "The first of the big yearly pushes: a shop, a blog, a new logo and more." },
  { year: "Late 2024", title: "Partners and a second bot", art: "p_lord", desc: "Tutla Assistance V2 ships. Partnerships with SpectageMC, MinecraftAFK and others." },
  { year: "Early 2025", title: "Tusan and MachiaOS begin", art: "p_scribe", desc: "Work starts on a language framework, and an operating system is planned." },
  { year: "May 2025", title: "Tusk and Tusan released", art: "r_horses", desc: "Both ship during the second May Progression." },
  { year: "Late 2025", title: "To Minecraft", art: "rider", desc: "Manhunt+, LeaveBind! and Leave This, GoBack! are released, work on Tums begins and the wiki opens." },
  { year: "May 2026", title: "Third May Progression", art: "r_ship", desc: "Tutla Client, PvP+, the CCS Editor, No Screen Share and a new account system with OAuth." },
  { year: "Today", title: "The road goes on", art: "p_king", desc: "Building toward MachiaOS 1.0, growing the team and shipping tools people want to use." },
];

export interface Accolade { id: string; title: string; art: string; value: (s: Stats) => string; desc: string; source?: string; url?: string }

export interface Stats { modrinth: Record<string, number>; stars: Record<string, number>; total: number; live: boolean }

const n = (v: number) => v.toLocaleString("en-GB");
export const ACCOLADES: Accolade[] = [
  { id: "downloads", title: "The People's Crown", art: "r_crown", value: (s) => `${n(s.total)} downloads`, desc: "Every Tutla Studios mod and plugin on Modrinth, counted together.", source: "Modrinth", url: "https://modrinth.com/organization/tutla-studios" },
  { id: "manhunt", title: "The Hunter's Helm", art: "r_helm", value: (s) => `${n(s.modrinth["manhunt-plus"] ?? 0)} downloads`, desc: "Manhunt+, the most downloaded manhunt plugin on Modrinth. Developed and managed by me.", source: "Modrinth, December 2026", url: mr("manhunt-plus", "plugin") },
  { id: "coding", title: "The Maker's Blade", art: "r_sword", value: () => "1st place, Coding", desc: "First in the coding contest at the CFAL Maker's Fete." },
  { id: "iimun", title: "The Delegate's Banner", art: "r_banner", value: () => "High Commendation", desc: "IIMUN 2026, in the UN Women committee. The council chamber keeps the full Model UN record." },
  { id: "olympiad", title: "The Thinking Wheel", art: "r_wheel", value: () => "2nd place, AI Olympiad", desc: "Second in a district-wide olympiad on artificial intelligence." },
  { id: "typing", title: "The Swift Quill", art: "r_quill", value: () => "2nd place, Speed typing", desc: "Second in the speed typing contest at the CFAL Maker's Fete." },
  { id: "tyler", title: "The Watchtower", art: "r_tower", value: () => "100,000+ members", desc: "Developer for Tyler Vitelli's Discord: bots, rules and moderation, with two promotions in six months." },
  { id: "pvp", title: "The Duellist's Arms", art: "r_arms", value: (s) => `${n(s.modrinth["pvp-plus-plugin"] ?? 0)} downloads`, desc: "PvP+, a plugin for duels, parties and matchmaking, with arenas that mend themselves. Developed and managed by me.", source: "Modrinth", url: mr("pvp-plus-plugin", "plugin") },
  { id: "library", title: "The Illuminator's Key", art: "r_key", value: () => "9,094 cutouts", desc: "The Medieval Asset Library, which the studio calls the world's largest of its kind. All free to use.", source: "medieval.tutla.net, size claimed by Tutla Studios", url: "https://medieval.tutla.net" },
  { id: "tongues", title: "The Maker of Tongues", art: "r_ink", value: () => "2 languages", desc: "Tusk for Discord bots and Tums for Minecraft, both grown from the Tusan framework.", source: "Tutla Wiki", url: wiki("tusan") },
  { id: "founder", title: "The Founder's Shield", art: "r_shield", value: () => "Since 26 December 2023", desc: "Founder, owner and lead developer of Tutla Studios.", source: "tutla.net", url: "https://tutla.net/about" },
];

/** Where the letter in the Raven Post goes. */
export const EMAIL = "ayaanibrahim1110@gmail.com";
export const CONTACT = [
  { name: "Email", note: EMAIL, url: `mailto:${EMAIL}` },
  { name: "Discord", note: "Fastest raven", url: "https://discord.tutla.net" },
  { name: "Tutla Studios", note: "tutla.net", url: "https://tutla.net" },
  { name: "Shop", note: "tutla.net/shop", url: "https://tutla.net/shop" },
  { name: "GitHub", note: "TutlaMC", url: "https://github.com/TutlaMC" },
  { name: "Modrinth", note: "TutlaMC", url: "https://modrinth.com/user/TutlaMC" },
  { name: "YouTube", note: "TutlaMC", url: "https://www.youtube.com/channel/UCQH2Ll_iGd7y_GT0og1ICMg" },
  { name: "Twitter", note: "@tutlamc", url: "https://twitter.com/tutlamc" },
  { name: "Instagram", note: "@tutlamc", url: "https://www.instagram.com/tutlamc/" },
];

/** Drolleries hidden around the world. */
export const MARGINALIA = [
  { id: "snail", art: "snail", name: "The Snail Knight", x: -20, z: -60, note: "Scribes drew knights fighting snails for a hundred years. Nobody wrote down why. The commit message just says \"fix\"." },
  { id: "rabbit", art: "rabbit", name: "The Rabbit's Revenge", x: 88, z: 30, note: "In the margins, the hares hunt the hunters. Role-based permissions were set up incorrectly." },
  { id: "imp", art: "imp", name: "Titivillus, More or Less", x: -40, z: -58, note: "The demon who collects scribes' typing errors. He has been reading this repository with interest." },
  { id: "fox", art: "fox", name: "The Upright Fox", x: -100, z: 6, note: "He preaches to geese. They agree to the terms without reading them." },
  { id: "owl", art: "owl", name: "The Night Reviewer", x: 40, z: -24, note: "Approves changes only after two in the morning." },
  { id: "hare", art: "hare", name: "The Off Hare", x: -34, z: 48, note: "He was index zero. Everybody started counting at one." },
  { id: "snail2", art: "snail2", name: "The Slow Build", x: 92, z: -20, note: "It has been compiling since 1240." },
];

export const QUESTS = [
  { id: "roads", name: "All Roads", text: "Set foot in all nine places of the realm.", reward: 60 },
  { id: "ink", name: "Let There Be Ink", text: "Have the scribe perform a script in the Scriptorium.", reward: 25 },
  { id: "lance", name: "Under Your Colours", text: "Win a joust at the Tournament Grounds.", reward: 40 },
  { id: "doors", name: "Good Neighbour", text: "Knock on six doors in the Free City.", reward: 25 },
  { id: "iron", name: "Strike While Hot", text: "Forge three pairs of skills that share a project.", reward: 30 },
  { id: "torch", name: "What the Dark Keeps", text: "Find every camp in the Outlands by torchlight.", reward: 25 },
  { id: "bones", name: "Loaded Bones", text: "Beat the innkeeper at dice.", reward: 40 },
  { id: "relics", name: "Handle With Care", text: "Look over four relics in the Hall of Accolades.", reward: 25 },
  { id: "arms", name: "A Name and Arms", text: "Design your own coat of arms.", reward: 20 },
  { id: "margins", name: "Life in the Margins", text: "Find the seven creatures hiding about the realm.", reward: 60 },
] as const;
export type QuestId = (typeof QUESTS)[number]["id"];

export const regionOf = (id: RegionId) => REGIONS.find((r) => r.id === id)!;
export const inRegion = (id: RegionId) => PROJECTS.filter((p) => p.region === id);
