# me.tutla.net

My portfolio as a walled medieval city you can ride through. Next.js, React and Three.js.

```sh
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

| Where | What |
|---|---|
| `src/data/realm.ts` | Every project, place, accolade and quest. Edit this to change the content |
| `src/data/story.ts` | Reads the studio timeline from tutla.net/llms.txt, hourly. Edit it in `lib/about.ts` of tutla.net, not here |
| `src/data/words.ts` | Project descriptions: GitHub description, else README intro, tutla.net or Modrinth, hourly. `desc` in `realm.ts` is only the saved copy |
| `src/data/landmarks.ts` | Map spots for everything that is not a project: skills, courses, staff work, awards, contacts, gates. Made from the lists in `realm.ts` |
| `src/game/city.ts` | The city plan: wall, gates, streets, district colours and roofs |
| `MUNS`, `SERVICE`, `COURSES`, `SKILL_ROLL` in that file | Model UN record, staff experience, courses and skills. Add an entry and every page shows it |
| `src/game/` | The world: terrain, shaders, engine, sound, saved progress, the hall |
| `src/ui/` | Title, HUD and menus. One file per place in `src/ui/toys/` |
| `src/app/scroll/` | The same portfolio as one illuminated page |
| `src/proxy.ts`, `next.config.ts` | Content security policy and security headers |
| `scripts/build-art.py` | Packs cutouts from the Tutla Medieval Asset Library into `public/art` |

## Checks

```sh
npm run typecheck && npm audit
node scripts/check-logic.mts       # dice, toy script language
node scripts/check-world.mts       # every place reachable, every entry on the map and in the scroll; needs a server
node scripts/sizes.mjs 390x844 panels   # or "rest": overflow, small or covered buttons at one size; dev server
node scripts/play.mjs joust        # plays one part in Chromium; needs the dev server
node scripts/perf.mjs              # weight and frame times; needs a production server on port 3100
```

`play.mjs` parts: keep, script, joust, square, guild, relay, case, oldtown, migrate, hall, tavern, world, quests, phone, phone2, ravens, pages.
