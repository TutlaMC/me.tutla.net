# me.tutla.net

My portfolio as a medieval world you can ride through. Next.js, React and Three.js.

```sh
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

| Where | What |
|---|---|
| `src/data/realm.ts` | Every project, place, accolade and quest. Edit this to change the content |
| `MUNS`, `SERVICE`, `COURSES`, `SKILL_ROLL` in that file | Model UN record, staff experience, courses and skills. Add an entry and every page shows it |
| `src/game/` | The world: terrain, shaders, engine, sound, saved progress, the hall |
| `src/ui/` | Title, HUD and menus. One file per place in `src/ui/toys/` |
| `src/app/scroll/` | The same portfolio as one plain page |
| `src/proxy.ts`, `next.config.ts` | Content security policy and security headers |
| `scripts/build-art.py` | Packs cutouts from the Tutla Medieval Asset Library into `public/art` |

## Checks

```sh
npm run typecheck && npm audit
node scripts/check-logic.mts       # dice, toy script language
node scripts/play.mjs joust        # plays one part in Chromium; needs the dev server
node scripts/perf.mjs              # weight and frame times; needs a production server on port 3100
```

`play.mjs` parts: keep, script, joust, city, forge, outlands, hall, tavern, world, quests, phone, phone2, ravens, pages.
