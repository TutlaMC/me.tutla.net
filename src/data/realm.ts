/** Everything the realm knows. The scroll, its rooms and its games all read from here. */

import type { Moment } from "./story";

export type RegionId = "square" | "tusan" | "discord" | "modrinth" | "games" | "workshops" | "oldtown" | "keep" | "hall" | "ravens";

export interface Region {
  id: RegionId; name: string; kind: string; art: string;
  /** Shown at the top of the section once it is open. */
  blurb?: string;
  /** Holds projects, so it is a chapter of the directory. */
  ward?: boolean;
}

export interface Project {
  id: string; name: string; region: RegionId; kind: string; art: string;
  /** Shown only when nothing better can be fetched. See words.ts. */
  desc: string; tech: string[];
  url?: string; repo?: string; wiki?: string;
  modrinth?: string; github?: string;
  /** Where else its description is read. "studio": its entry on tutla.net, ahead of GitHub. "readme": the opening of its README, if GitHub has none. Otherwise Modrinth. */
  words?: "readme" | "studio";
  status?: "ruin" | "fork" | "retired";
  /** Which row of the Minecraft Quarter it stands in. Without one, it is a toolmaker. */
  wing?: "plugin" | "mod";
  /** Gets a large spread on the scroll. */
  featured?: string;
}

export const REGIONS: Region[] = [
  { id: "keep", name: "The Keep", kind: "About", art: "keep",
    blurb: "The keeper's book lies open on the desk. Turn the pages." },
  { id: "hall", name: "Accolades", kind: "Accolades", art: "hall" },
  { id: "square", name: "Tutla Square", kind: "Websites", art: "market", ward: true,
    blurb: "A door for every tutla.net address. A few have burnt down. Nobody has got round to them." },
  { id: "tusan", name: "Tusan Quarter", kind: "Languages", art: "arch2", ward: true,
    blurb: "New languages are written here, argued over and taught to machines." },
  { id: "discord", name: "Discord Quarter", kind: "Discord", art: "arch1", ward: true,
    blurb: "The loudest streets in the city. Tusk Street brings the bots straight in from the Tusan Quarter." },
  { id: "modrinth", name: "Minecraft Quarter", kind: "Minecraft and Modrinth", art: "tourney", ward: true,
    blurb: "Everything for Minecraft. Plugins on one side, mods on the other, and the toolmakers behind them." },
  { id: "games", name: "Games Quarter", kind: "Games", art: "arch3", ward: true,
    blurb: "One playhouse so far, and plots marked out for the next ones." },
  { id: "workshops", name: "The Workshops", kind: "Systems and tools", art: "forge", ward: true },
  { id: "oldtown", name: "Old Town", kind: "Personal repos", art: "c_old1", ward: true },
  { id: "ravens", name: "The Raven Post", kind: "Contact", art: "dovecote",
    blurb: "Ravens leave here for every corner of the known internet." },
];

const gh = (r: string) => `https://github.com/${r}`;
const mr = (s: string, t = "mod") => `https://modrinth.com/${t}/${s}`;
const wiki = (s: string) => `https://wiki.tutla.net/${s}`;

export const PROJECTS: Project[] = [
  // Languages
  { id: "tusanlib", name: "Tusan", words: "readme", region: "tusan", kind: "Language framework", art: "cathedral",
    desc: "Library for creating programming languages, compilers & translators. Planned to be ported to Java, Javascript & C++ soon.", tech: ["Python", "Java"], repo: gh("Tutla-Studios/tusan"), wiki: wiki("tusan"), github: "Tutla-Studios/tusan" },
  { id: "tusk", name: "Tusk", region: "tusan", kind: "Discord bot language", art: "cat1",
    desc: "Skript for Discord", tech: ["Python", "Tusan", "Discord"], url: "https://tusk.tutla.net", repo: gh("Tutla-Studios/Tusk"), wiki: wiki("tusk"), github: "Tutla-Studios/Tusk" },
  { id: "tums", name: "Tums", words: "readme", featured: "Write Minecraft mods in plain English.", region: "tusan", kind: "Minecraft scripting", art: "cat2",
    desc: "A Minecraft mod and plugin that makes Minecraft development simpler", tech: ["Java", "Tusan", "Minecraft"], url: mr("tums"), repo: gh("Tutla-Studios/tums"), wiki: wiki("tums"), modrinth: "tums", github: "Tutla-Studios/tums" },
  { id: "ctml", name: "CTML", featured: "Screens, HUDs and holograms without touching Java.", region: "tusan", kind: "Minecraft UI", art: "cat4",
    desc: "HTML for Minecraft UI", tech: ["Java", "Minecraft"], url: mr("ctml"), repo: gh("Tutla-Studios/ctml"), wiki: wiki("ctml"), modrinth: "ctml", github: "Tutla-Studios/ctml" },

  // Mods and plugins
  { id: "manhunt", name: "Manhunt+", words: "readme", featured: "The most downloaded manhunt plugin on Modrinth.", region: "modrinth", wing: "plugin", kind: "Plugin", art: "house8",
    desc: "Manhunt+ is a powerful Minecraft manhunt plugin featuring compass tracking across dimensions, twists, and full control over the hunt!", tech: ["Java", "Paper", "Minecraft"], url: mr("manhunt-plus", "plugin"), repo: gh("Tutla-Studios/manhunt-plus"), modrinth: "manhunt-plus", github: "Tutla-Studios/manhunt-plus" },
  { id: "leavethis", name: "Leave This, GoBack!", words: "readme", region: "modrinth", wing: "mod", kind: "Mod", art: "house3",
    desc: "A simple mod that lets you go back to the previous slot after clicking on the same slot twice. No more messy keyboard smashes!", tech: ["Java", "Fabric", "Minecraft"], url: mr("leave-this-go-back"), repo: gh("Tutla-Studios/LeaveThisGoBack"), modrinth: "leave-this-go-back" },
  { id: "pvpplus", name: "PvP+", words: "readme", region: "modrinth", wing: "plugin", kind: "Plugin", art: "c_rose2",
    desc: "A fully featured PvP plugin for Paper 26.4.1+ - duels, parties, arenas, kits, matchmaking, statistics, and spectating. Built for competitive servers that want a complete out-of-the-box pvp plugin without bloat.", tech: ["Java", "Paper", "Minecraft"], url: mr("pvp-plus-plugin", "plugin"), repo: gh("Tutla-Studios/PvP-Plus"), modrinth: "pvp-plus-plugin" },
  { id: "leavebind", name: "LeaveBind!", region: "modrinth", wing: "mod", kind: "Mod", art: "c_red1",
    desc: "LeaveBind! Lets you bind leaving a server with a keybind", tech: ["Java", "Fabric", "Minecraft"], url: mr("leavebind"), repo: gh("Tutla-Studios/leavebind"), modrinth: "leavebind", github: "Tutla-Studios/leavebind" },
  { id: "client", name: "Tutla Client", region: "modrinth", wing: "mod", kind: "Client mod", art: "c_tall1",
    desc: "Official Tutla Client", tech: ["Java", "Fabric", "Minecraft"], url: mr("tutla-client"), repo: gh("Tutla-Studios/TutlaClient"), modrinth: "tutla-client", github: "Tutla-Studios/TutlaClient" },
  { id: "spoofer", name: "Spoofer+", words: "readme", region: "modrinth", wing: "mod", kind: "Mod", art: "c_tall2",
    desc: "A Minecraft mod that lets you spoof (fake!) your F3 menu and Mod Menu list. Currently, in BETA.", tech: ["Java", "Fabric", "Minecraft"], url: mr("spoofer-plus"), repo: gh("Tutla-Studios/spoofer-plus"), modrinth: "spoofer-plus" },
  { id: "noscreenshare", name: "No Screen Share", region: "modrinth", wing: "mod", kind: "Mod", art: "c_red4",
    desc: "Prevent your huds from being visible in a screenshare", tech: ["Java", "Fabric", "Minecraft"], url: mr("noscreenshare"), modrinth: "noscreenshare" },
  { id: "ccsmod", name: "CCS Editor mod", region: "modrinth", wing: "mod", kind: "Mod", art: "house2",
    desc: "Make, Edit and Create workflows using CCS Node Editor. Comes with an AI if your too lazy to make scripts!", tech: ["Java", "Fabric", "Minecraft"], url: mr("ccs-editor"), modrinth: "ccs-editor" },
  { id: "donate", name: "Donate", region: "modrinth", wing: "plugin", kind: "Plugin", art: "c_gold2",
    desc: "A simple and customizable donate plugin link with beautifully formatted messages.", tech: ["Java", "Paper", "Minecraft"], url: mr("donate", "plugin"), repo: gh("Tutla-Studios/Donate"), modrinth: "donate" },
  { id: "hardplayers", name: "HardPlayers", region: "modrinth", wing: "mod", kind: "Mod", art: "ruin3", status: "retired",
    desc: "Custom Player Mod. Discontinued", tech: ["Java", "Fabric", "Minecraft"], url: mr("hardplayers"), modrinth: "hardplayers" },
  { id: "playerhider", name: "Server Player Hider", region: "modrinth", wing: "mod", kind: "Mod, forked", art: "c_green2", status: "fork",
    desc: "Hides chosen players on a server with commands. A fork, kept up to date.", tech: ["Java", "Minecraft"], url: mr("server-player-hider"), repo: gh("TutlaMC/PlayerHider"), modrinth: "server-player-hider" },

  // Sites
  { id: "home", name: "tutla.net", region: "square", kind: "Studio site", art: "city",
    desc: "The front gate of Tutla Studios: projects, blog and the people behind them.", tech: ["TypeScript", "Next.js", "Tailwind CSS", "PostgreSQL"], url: "https://tutla.net" },
  { id: "medieval", name: "Medieval Asset Library", region: "square", kind: "Open library", art: "house7",
    desc: "World's largest medieval asset library: 9,094 free transparent PNG cutouts from real manuscripts. People, animals, armour, weapons, frames, initials. Public domain, CC0 and CC BY.", tech: ["Python", "Docker"], url: "https://medieval.tutla.net", repo: gh("Tutla-Studios/medieval-manuscript-assets"), github: "Tutla-Studios/medieval-manuscript-assets" },
  { id: "riddance", name: "Riddance", featured: "A new mystery to solve every day.", region: "games", kind: "Daily game", art: "playhouse",
    desc: "A free murder mystery every day. Read the evidence, question the suspects and name the killer.", tech: ["TypeScript", "React", "Vite", "Tailwind CSS", "PostgreSQL"], url: "https://riddance.tutla.net" },
  { id: "tuskcord", name: "TuskCord", featured: "Write a bot in the browser and it stays online for free.", region: "tusan", kind: "Bot hosting", art: "house5",
    desc: "Build a Discord bot with code or a no-code builder, then host it for free. Each bot runs in its own locked-down sandbox.", tech: ["TypeScript", "Discord", "Tusan", "Docker"], url: "https://tuskcord.tutla.net" },
  { id: "wiki", name: "Tutla Wiki", region: "square", kind: "Documentation", art: "house4",
    desc: "Documentation for the studio's plugins, mods, apps and libraries. Open source and community driven.", tech: ["TypeScript", "Next.js", "Tailwind CSS"], url: "https://wiki.tutla.net", repo: gh("Tutla-Studios/wiki.tutla.net") },
  { id: "ccs", name: "CCS Node Editor", region: "square", kind: "Visual editor", art: "house2",
    desc: "Build ClickCrystals scripts by dragging nodes, edit them with highlighting, or have them generated.", tech: ["TypeScript", "React", "Vite", "Tailwind CSS", "Minecraft"], url: "https://ccs.tutla.net" },
  { id: "assistantweb", name: "Assistant dashboard", region: "discord", kind: "Web dashboard", art: "house1",
    desc: "Where server owners set up the Tutla Assistant bot.", tech: ["TypeScript", "Discord"], url: "https://assistant.tutla.net" },
  { id: "account", name: "Tutla Account", region: "square", kind: "Accounts and OAuth", art: "tower1",
    desc: "One account for everything, and an OAuth 2.0 provider that other apps can sign in with.", tech: ["TypeScript", "PostgreSQL"], url: "https://account.tutla.net" },
  { id: "tracker", name: "Tracker", region: "square", kind: "Bugs and ideas", art: "house3",
    desc: "Report bugs, share ideas and follow what the studio is building.", tech: ["TypeScript"], url: "https://tracker.tutla.net" },
  { id: "tools", name: "Tutla Tools", region: "square", kind: "Odds and ends", art: "house6",
    desc: "A drawer of small web tools.", tech: ["TypeScript", "Next.js"], url: "https://tools.tutla.net", repo: gh("Tutla-Studios/tools.tutla.net") },
  { id: "discordhub", name: "Discord", region: "discord", kind: "Community", art: "bluehall",
    desc: "The town square. Come and say hello.", tech: ["Discord"], url: "https://discord.tutla.net" },
  { id: "blog", name: "Old blog", region: "square", kind: "Fallen house", art: "ruin5", status: "ruin",
    desc: "The first home of the blog, now closed. Posts live on tutla.net.", tech: ["TypeScript", "Next.js"], url: undefined },
  { id: "api", name: "Tutla API", region: "square", kind: "Fallen house", art: "ruin1", status: "ruin",
    desc: "The studio's old API. The account service took over its work.", tech: ["Python", "PostgreSQL"] },
  { id: "roast", name: "Roast DB", words: "readme", region: "square", kind: "Fallen house", art: "ruin2", status: "ruin",
    desc: "Simple roastdb in postgre/nextjs+tailwind. js to use on my friends lol", tech: ["TypeScript", "Next.js", "PostgreSQL"], repo: gh("Tutla-Studios/roast.tutla.net") },
  { id: "osint", name: "OSINT list", region: "square", kind: "Fallen house", art: "ruin3", status: "ruin",
    desc: "A list of open-source intelligence tools. Offline, source still up.", tech: ["HTML"], repo: gh("Tutla-Studios/osint.tutla.net") },

  // Bots, systems and tools
  { id: "assistant", name: "Tutla Assistant", words: "studio", featured: "One bot with moderation, AI and a modding system of its own.", region: "discord", kind: "Discord bot", art: "c_rose1",
    desc: "A feature rich Discord bot loaded with QoL commands, AI integration, a modding system, moderation and a full command framework. Free and open source.", tech: ["Python", "Discord"], url: "https://assistant.tutla.net", repo: gh("Tutla-Studios/tutla-assistant"), github: "Tutla-Studios/tutla-assistant" },
  { id: "machia", name: "MachiaOS", words: "studio", region: "workshops", kind: "Linux distribution", art: "her2",
    desc: "An innovative Linux distro specifically designed for programmers and gamers who are sick of setting things up & slow productivity workflows. Just boot and it comes with everything you need.", tech: ["Linux", "Bash"] },
  { id: "twoice", name: "Twoice", words: "studio", region: "workshops", kind: "Linux audio", art: "her3",
    desc: "A voice changer and soundboard built natively for Linux. Real-time audio manipulation without Wine and installer for custom sounds", tech: ["C++", "Linux"] },
  { id: "design", name: "Tutla Design", words: "readme", region: "square", kind: "Design system", art: "tower2",
    desc: "The primary desing system for all (most) tutla projects. Everything is built on a single set of design tokens, so the website, the account dashboard and any future app share one visual language.", tech: ["TypeScript", "React"], repo: gh("Tutla-Studios/tutla-design"), github: "Tutla-Studios/tutla-design" },
  { id: "wimp", name: "WIMP", region: "tusan", kind: "Package manager", art: "c_gold2",
    desc: "Package Manager for Tusk", tech: ["Python", "Tusan"], repo: gh("Tutla-Studios/wimp-packages") },

  // Personal repositories
  { id: "warroom", name: "War Room 1936", words: "readme", region: "oldtown", kind: "Interactive map", art: "c_tall2",
    desc: "Interactive war map and control room for the crisis committee. Runs on this laptop without internet.", tech: ["TypeScript", "React", "Vite"], repo: gh("TutlaMC/almun-hcc"), github: "TutlaMC/almun-hcc" },
  { id: "trueclient", name: "TrueClient", region: "modrinth", kind: "Minecraft launcher", art: "c_old2",
    desc: "A custom Minecraft launcher for the desktop.", tech: ["TypeScript", "React", "Electron", "Vite", "Minecraft"], repo: gh("TutlaMC/trueclient"), github: "TutlaMC/trueclient" },
  { id: "gonzaga", name: "gonzagamod", region: "modrinth", kind: "Server mod", art: "c_wood2",
    desc: "A mod for one private server. Its own README sends you to Manhunt+ instead.", tech: ["Java", "Minecraft"], repo: gh("TutlaMC/gonzagamod") },
  { id: "genz", name: "Gen Z Dictionary", region: "oldtown", kind: "Website", art: "c_pale1",
    desc: "A dictionary for words your parents ask about.", tech: ["JavaScript"], url: "https://genz-dictionary-amber.vercel.app", repo: gh("TutlaMC/genz-dictionary") },
  { id: "chat", name: "ChatApp", region: "oldtown", kind: "Desktop app", art: "c_old4",
    desc: "Basic chatapp in python", tech: ["Python"], repo: gh("TutlaMC/ChatApp") },
  { id: "ccdesktop", name: "ClickCrystals Desktop", region: "modrinth", kind: "Script editor", art: "ruin2", status: "retired",
    desc: "ClickCrystals tool made for levelling up your ClickCrystal Experience!", tech: ["Python", "HTML"], repo: gh("TutlaMC/ClickCrystalsDesktopApp"), github: "TutlaMC/ClickCrystalsDesktopApp" },
  { id: "ccfork", name: "ClickCrystals", region: "modrinth", kind: "Fork", art: "c_old3", status: "fork",
    desc: "Forks of the ClickCrystals mod and its website, a project led by others.", tech: ["Java", "TypeScript", "Minecraft"], repo: gh("TutlaMC/ClickCrystals") },
  { id: "forks", name: "Borrowed tools", region: "oldtown", kind: "Forks", art: "outlands", status: "fork",
    desc: "Forks of ImproperUI, Effortless and Vencord. Other people's work, borrowed and studied.", tech: ["Java", "TypeScript"], repo: "https://github.com/TutlaMC?tab=repositories&type=fork" },
];

/** Skills for the anvil. Each one here appears in at least one project's `tech`. */
export const SKILLS: { name: string; group: string }[] = [
  ...["Java", "Python", "TypeScript", "JavaScript", "C++", "Bash", "HTML"].map((name) => ({ name, group: "Languages" })),
  ...["React", "Next.js", "Vite", "Tailwind CSS", "Electron", "Fabric", "Paper", "Tusan"].map((name) => ({ name, group: "Frameworks" })),
  ...["PostgreSQL", "Docker", "Linux", "Discord", "Minecraft"].map((name) => ({ name, group: "Ground worked" })),
];

/** What I do, most important first. */
export const CRAFTS = [
  { name: "Coding", art: "p_smith", note: "Coding is the \"Tutla\" in \"TutlaMC\"" },
  { name: "Video editing", art: "p_horn", note: "Editing, storytelling, art and sound design." },
  { name: "Photography & colour grading", art: "sun", note: "The superpower of lightbending. Music to your eyes." },
  { name: "Public speaking and debate", art: "p_lord", note: "Speeches, the ability to debate with deductive logic and MUNs" },
  { name: "3D art and modelling", art: "tower2", note: "Art of painting, sculpting and texturing three dimensions, not 2, ew." },
  { name: "Administration and management", art: "p_guard", note: "Managing teams, bots and rules for communities of over 120,000. Read experience below." },
];

/** The full list of skills. Add to any list and it shows up on the scroll. */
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
  { name: "ClickCrystals", role: "Moderator", desc: "Gives support and works on development.", months: 36, time: "3+ years", members: 10000, promoted: 1, now: true },
  { name: "Partner management", role: "Partner Manager", desc: "Arranged partnerships for about ten servers, with 400,000 members between them.", months: 4, time: "4 months in all", members: 400000 },
  { name: "Tyler Vitelli's Discord", role: "Developer", desc: "Managed the bots, rewrote the rules and moderated members.", months: 6, time: "6 months", members: 120000, promoted: 2 },
  { name: "Winter Rewards", role: "High Staff", desc: "On the senior team while the server was at its peak.", months: 6, time: "About 6 months", promoted: 4, members: 4000 },
  { name: "Official 1.9+ Minecraft Meme PvP Tierlist", role: "Developer and LT3 Tester", desc: "Set up the Discord server, managed its systems and tier tested players.", months: 12, time: "1 year", members: 200, promoted: 2 },
  { name: "/profilepictures", role: "Staff", desc: "A Discord community for profile pictures & editors.", months: 6, time: "About 6 months", members: 1500 },
  { name: "Xerox Company", role: "Development team", desc: "A Discord server. (not printers lol)", months: 2, time: "About 2 months", promoted: 2 },
  { name: "Goofy Panda Server", role: "Helper", desc: "A small Discord community for profile pictures.", months: 2, time: "2 months", members: 60 },
];

/**
 * Model UN record, shown as a list under Accolades.
 * To add a conference, add an entry. The chamber seats it and adds chairs when it needs them.
 * Only `conference`, `year` and `committee` are required.
 */
export interface Mun { conference: string; year: number; committee: string; short?: string; portfolio?: string; award?: string; role?: string; note?: string; url?: string }
export const MUNS: Mun[] = [
  { conference: "IIMUN", year: 2026, committee: "UN Women", short: "UNW", award: "High Commendation" },
];

export interface Accolade { id: string; title: string; art: string; value: (s: Stats) => string; desc: string; source?: string; url?: string }

export interface Stats { modrinth: Record<string, number>; stars: Record<string, number>; total: number; live: boolean; story: Moment[]; words: Record<string, string> }

const n = (v: number) => v.toLocaleString("en-GB");
export const ACCOLADES: Accolade[] = [
  { id: "downloads", title: "The People's Crown", art: "r_crown", value: (s) => `${n(s.total)} downloads`, desc: "Minecraft mods, projects and plugins on Modrinth.", source: "Modrinth", url: "https://modrinth.com/organization/tutla-studios" },
  { id: "manhunt", title: "The Hunter's Helm", art: "r_helm", value: (s) => `#1 Manhunt Plugin`, desc: "Manhunt+, the most downloaded manhunt plugin on Modrinth.", source: "Modrinth, December 2026", url: mr("manhunt-plus", "plugin") },
  { id: "coding", title: "The Maker's Blade", art: "r_sword", value: () => "1st place, Coding", desc: "First in the coding contest at the CFAL Maker's Fete." },
  { id: "iimun", title: "The Delegate's Banner", art: "r_banner", value: () => "High Commendation", desc: "IIMUN 2026, in the UN Women committee." },
  { id: "olympiad", title: "The Thinking Wheel", art: "r_wheel", value: () => "2nd place, AI Olympiad", desc: "Second in a district-wide olympiad on artificial intelligence." },
  { id: "typing", title: "The Swift Quill", art: "r_quill", value: () => "2nd place, Speed typing", desc: "Second in the speed typing contest at the CFAL Maker's Fete." },
  { id: "discord", title: "The Watchtower", art: "r_tower", value: () => "Moderated & Managed 500,000+", desc: "Worked as developer for Tyler Vitelli's Discord and did Partner Mangement for servers with member counts totalling to ~400k" },
  { id: "pvp", title: "The Duellist's Arms", art: "r_arms", value: (s) => `#1 PvP Plugin on Modrinth`, desc: "PvP+, a plugin for duels, parties and matchmaking, with arenas with mending.", source: "Modrinth", url: mr("pvp-plus-plugin", "plugin") },
  { id: "library", title: "The Illuminator's Key", art: "r_key", value: () => "#1 Largest Medieval Asset Library", desc: "The Medieval Asset Library with 9000+ free assets for anyone to use. Largest medieval asset pack in the world as of 2027", source: "medieval.tutla.net", url: "https://medieval.tutla.net" },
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
  { id: "snail", art: "snail", name: "The Snail Knight", note: "Scribes drew knights fighting snails for a hundred years. Nobody wrote down why. The commit message just says \"fix\"." },
  { id: "rabbit", art: "rabbit", name: "The Rabbit's Revenge", note: "In the margins, the hares hunt the hunters. Role-based permissions were set up incorrectly." },
  { id: "imp", art: "imp", name: "Titivillus, More or Less", note: "The demon who collects scribes' typing errors. He has been reading this repository with interest." },
  { id: "fox", art: "fox", name: "The Upright Fox", note: "He preaches to geese. They agree to the terms without reading them." },
  { id: "owl", art: "owl", name: "The Night Reviewer", note: "Approves changes only after two in the morning." },
  { id: "hare", art: "hare", name: "The Off Hare", note: "He was index zero. Everybody started counting at one." },
  { id: "snail2", art: "snail2", name: "The Slow Build", note: "It has been compiling since 1240." },
];


export const regionOf = (id: RegionId) => REGIONS.find((r) => r.id === id)!;
export const inRegion = (id: RegionId) => PROJECTS.filter((p) => p.region === id);

/** Shown at the top of the scroll and in the Keep's book. */
export const INTRO = {
  who: "I'm a small indie developer, working for Tutla Studios along with a small team. This portfolio is a culmination of 8 years of work and collection of skills",
  what: "I build stuff. Well, stuff that usually deals with \"stuff\" annoys me much like people who drink Monster. And yes, I do have an obsession over historical art and fantasy which directly affect my work. Aswell as philosophy, debate/speech and strategy being a few other interests.",
};
export const NUMBERS: { value: (s: Stats) => string; label: string }[] = [
  { value: (s) => n(s.total), label: "Modrinth downloads" },
  { value: () => String(PROJECTS.filter((p) => !p.status).length), label: "working projects" },
  { value: () => "~500k", label: "People managed, moderated/administered" },
  { value: () => "3", label: "World #1 Projects" },
  { value: () => "8", label: "years of building" },
];
