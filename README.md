# me.tutla.net

My portfolio as one illuminated medieval scroll. Its sections open into halls, and some of them hold games. Next.js, React and Three.js.

```sh
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

| Where | What |
|---|---|
| `src/data/realm.ts` | Every project, section and accolade. Edit this to change the content |
| `src/data/story.ts` | Reads the studio timeline from tutla.net/llms.txt, hourly. Edit it in `lib/about.ts` of tutla.net, not here |
| `src/data/words.ts` | Project descriptions: GitHub description, else README intro, tutla.net or Modrinth, hourly. `desc` in `realm.ts` is only the saved copy |
| `MUNS`, `SERVICE`, `COURSES`, `SKILL_ROLL` in that file | Model UN record, staff experience, courses and skills. Add an entry and every page shows it |
| `src/app/page.tsx` | The scroll, as it looks with everything closed |
| `src/ui/halls.tsx` | What opens where: sections, games, their buttons and links (`/#square-open`, `/#play-stage`) and the Back button |
| `src/data/songs.ts` | The playlist of the music cloud: Apple Music links, whose official previews are played, or files of your own in `public/music` |
| `src/ui/Story.tsx` | The story: scrolling down carries it sideways until it ends |
| `src/ui/rooms/`, `src/ui/games/` | The opened sections and the games. Loaded only when opened |
| `src/game/` | The toy script and the 3D hall |
| `src/proxy.ts`, `next.config.ts` | Content security policy and security headers |
| `scripts/build-art.py` | Collects cutouts from the Tutla Medieval Asset Library into `public/art` |

## Checks

```sh
npm run typecheck && npm audit
node scripts/check-logic.mts       # toy script, texts read from other pages
node scripts/check-scroll.mts      # every entry, link and picture; needs a server
node scripts/sizes.mjs 390x844 rooms    # or "games": overflow, small or covered buttons at one size
node scripts/play.mjs stage        # plays one part in Chromium
node scripts/perf.mjs              # weight and frame times; needs a production server on port 3100
```

`play.mjs` parts: open, history, book, square, story, work, accolades, experience, anvil, relics, stage, case, music, creatures, phone, phone2, phone3, phone4, pages.

The map this site used to be is in git, up to commit `436e1c8`.
