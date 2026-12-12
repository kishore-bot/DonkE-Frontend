# DonkE Mobile Web

DonkE is a mobile browser client for Kazhutha, the Kerala card game. Empty your hand to escape. When a player cannot follow suit, a Strike sends the pile to the player who played the highest card of the led suit. Watch the [recorded mobile walkthrough](docs/donke-mobile-demo.webm), or open **Watch a sample match** on the home screen to step through a deal.

## Run locally

Install Bun 1.4.5 and Node.js 22.12 or later. From this repository run:

```sh
bun install --frozen-lockfile
cp .env.example .env.dev
bun run dev
```

Open **http://localhost:5173**. The bundled replay works immediately. For practice and story, start the [backend](https://github.com/kishore-bot/DonkE-Backend/blob/review-fixes/README.md) on port 8000. Online rooms, matchmaking, chat, and saved rewards require its online stack. A new online player signs in, chooses a username and character, then joins a table.

For a containerized frontend, run `podman compose up --build`. On Windows, use the backend's WSL distribution. The frontend container reaches the API at `http://host.containers.internal:8000`. To override Compose settings, copy [.env.podman.example](.env.podman.example) to `.env.podman` and run `podman compose --env-file .env.podman up --build`.

## Configuration and deployment

| Setting | Purpose |
| --- | --- |
| `DONKE_API_PROXY` | Backend origin for Vite's development HTTP and WebSocket proxy. Host default is `http://127.0.0.1:8000`. |
| `VITE_GOOGLE_CLIENT_ID` | Public Google web client ID. Match the backend's `DONKE_GOOGLE_CLIENT_ID` and register the frontend origin with Google. |
| `DONKE_BASE_PATH` | Site prefix, such as `/donke/`. Set during the production build. |

`bun run dev` reads `.env.dev`. Supply production values in the build environment or `.env.production.local`. Serve the generated `dist/` over HTTPS. Forward `/api` on the same origin to the backend, including WebSocket upgrades. Serve model files, art, audio, and the sample replay under the configured site prefix. Only public browser configuration belongs in `VITE_*` variables.

## How the client works

| Flow | Implementation |
| --- | --- |
| Navigation and identity | [App.tsx](src/app/App.tsx) owns navigation, the player session, and practice state across screens. Every other screen loads on first visit (see Loading and offline). [Session handling](src/shared/session/session.ts) coordinates token refresh across tabs. |
| First-visit guide | [Guide](src/features/guide) tours the home screen once per browser: it spotlights each main control inside the app frame with a short note and ends on a practice match. [Steps](src/features/guide/steps.ts) name their target by selector and are skipped when it is absent. How to Play restarts the tour. |
| Practice and story | [usePractice](src/features/practice/hooks/usePractice.ts) keeps the pending move and request ID until acknowledgment. A retry can recover the original result. The [chronicle](src/features/story/content/saga.ts) runs practice duels through the Spade Kingdom raid and saves clears on the device. During a Royal Knights Trials season [its arcs open one a week](src/features/story/helpers/chronicleRelease.ts), ending on the Spade arc. During a `black-clover-s1` season the [story map](src/features/story/components/BlackCloverMap.tsx) replaces the hero arcs and the chronicle; with no season, another pack, or a failed or pending season lookup, the local story stays. Story challenges can share a seeded opening. Signed-in players can claim chapter progress and season rewards. Leaving or starting over sends `DELETE /practice/{id}`, which frees the player's practice slot. |
| Screen lock and resume | [resume.ts](src/features/practice/helpers/resume.ts) keeps the open practice, story, or campaign table in `sessionStorage`. That storage survives a phone discarding the tab. On reload the app fetches the table again with `GET /practice/{id}`. [useLiveMatch](src/features/online/hooks/useLiveMatch.ts) reconnects as soon as the page is visible or back online, probes a quiet socket with a ping, and replaces a socket that stays silent for 25 s. It also resends a move that was waiting for its ack, with the same request ID. The backend auto-plays for a locked phone during a grace window, without counting toward bot takeover. |
| Online table | [Online](src/features/online) manages rooms, invites, matchmaking, and the live table. The client obtains a single-use socket ticket and resumes from its last applied sequence. The backend owns legal moves, deadlines, results, and rewards. The room panel counts every seat, for example "You + 3 bots · 4 seats", so a table of bots never reads as a one-on-one. |
| Season finals | [Finals](src/features/finals) covers the `black-clover-s1` season title. While that season runs, [Your road to Wizard King](src/features/finals/components/FinalsRoad.tsx) sits above the story map with chapter and online-point progress, the finals countdown and the standings. A season without finals shows no panel, and guests are asked to sign in. A qualified player gets **Create finals table** there and in the online lobby while the finals are open. Finals rooms use the normal room screen and invites, and [useLobby](src/features/online/hooks/useLobby.ts) says why one closed. [PlayerTitles](src/features/finals/components/PlayerTitles.tsx) loads the champions once and keys titles by player id (O(1) per seat) for standings, the profile, room seats and the online table. |
| Sound, music, and haptics | [Feedback](src/shared/feedback) maps each game moment, such as a card played, a strike, a pickup, your turn, or a win, to a sound, a vibration, and an announcer line ([cues.ts](src/shared/feedback/cues.ts)). [Audio](src/shared/audio) runs one Web Audio graph with effects, music, and voice buses. It unlocks on the first tap and suspends while the page is hidden. Effects and music are synthesized at runtime, so they need no asset files. Players control sound and feel in **Profile → Sound & feel** ([preferences](src/shared/feedback/preferences.ts)): effects, music, announcer, vibration, volume, and move speed. Vibration uses the Vibration API, which works on Android only; iOS Safari has no vibration. |
| Table aids | Each seat shows the suits it has shown it cannot follow, recorded after a strike ([useSuitVoids](src/features/table/hooks/useSuitVoids.ts)). Seats with one or two cards left pulse. Hands of seven or more cards overlap so the whole hand fits on a phone. |
| Pre-rendered FX | [FxClip](src/shared/ui/FxClip.tsx) plays nine original clips from [public/videos/fx](public/videos/fx): one-shot overlays above the table (Vettu, escape, Donkey, finals crown), loops behind the Road to Wizard King and story map headers, and a led-suit backdrop behind the felt from 768 px. [fxMode](src/shared/helpers/fxMode.ts) picks video or poster. See [docs/performance.md](docs/performance.md#videosfx-pre-rendered-clips). |
| Replay and rendering | [Replay](src/features/replay) indexes events once and selects frames by index. [Table](src/features/table) presents confirmed game state. WebGL scenes load on demand and respect reduced motion. HTML provides the controls and game feedback. |
| Season content | [Season](src/features/season) validates published manifests. [Story](src/features/story) renders chapters, dialogue, objectives, and transformations. The Royal Knights Trials scorecard uses server chapter availability and passes the chapter’s fixed route when starting an attempt. The Black Clover map shows 26 server-verified chapters in three acts, with the current act open. [Its content](src/features/story/content/blackClover.ts) joins each server chapter id to existing dialogue. A chapter plays its opening lines, then a one-on-one server duel. Winning means escaping with the objective met; the result screen plays the [matching lines](src/features/story/helpers/storyOutcome.ts) and offers the next chapter once the server confirms the clear. Published media, equipped emotes, and unlocked forms follow server state. Season artwork, rigs, sets and clips come from the media bucket through the API redirect that [packAsset](src/features/season/helpers/packAsset.ts) names. See the [Royal Knights Trials handoff](docs/royal-knights-trials.md) for the development preview, asset exports, and release dependencies. |
| Store and rewards | [Progress](src/features/progress) renders server prices, inventory, streak rewards and credits. The store rotates four daily deals each UTC day and counts down to the next. [Character collections](src/features/progress/components/CharacterWardrobe.tsx) preview distinct outfits, emotes and original music through the app audio mixer. An owned and equipped card skin styles the player's hand in practice and online play. [SeasonRoad](src/features/progress/components/SeasonRoad.tsx) lays the season tiers out as a scrolling reward road with milestone chests, perks and the season bank. [DailyLogin](src/features/progress/components/DailyLogin.tsx) claims the daily coins and shows the once-a-day reward popup. [TableReaction](src/features/table/components/TableReaction.tsx) renders the same reaction in the store preview and at a live table. |
| Glass surfaces and controls | [Tokens](src/app/styles/tokens.css) define tint, edges, opacity, motion, and touch sizing. [Materials](src/app/styles/materials.css) applies blur to fixed navigation, the table HUD, and dialogs. [Buttons](src/app/styles/buttons.css) shares solid fills and interaction states across native and expressive controls. [liquid.css](src/app/styles/liquid.css) is the Liquid Glass pass: a bevel, depth and a lens highlight on the floating chrome only (dock, header capsule, table HUD, sheets, dialogs), a lit finals panel, card stock with a sheen, a felt table, and the springs for dealing and listing. It has solid fallbacks for reduced transparency and for browsers without `backdrop-filter`, and moves only transform and opacity. |
| Adaptive layouts | [adaptive.css](src/app/styles/adaptive.css) widens the phone column. A landscape phone (560 px and wider) and any wider screen get a side-by-side table: the field on the left, your hand wrapped into rows on the right ([arena](src/features/table/styles/arena.css) is the phone base). From 720 px, screens outside the navigation shell sit in a framed shell up to 1440 px; results, the lobby and the finals room use two columns (`split-layout` wrappers in [RoomPanel](src/features/online/components/RoomPanel.tsx) and [LobbyMenu](src/features/online/components/LobbyMenu.tsx) collapse to one column on phones). The offline strip is part of the flow, so it never covers the header. Below 12 px type does not exist: every font size is at least 0.75 rem. [cardFlight.ts](src/features/table/helpers/cardFlight.ts) flies a played card from your hand to the table (FLIP, transform only). |
| Loading and offline | Home is the only screen in the start-up bundle ([App.tsx](src/app/App.tsx), about 86 KB gzip with React). Every other screen, the rules dialog, the tour and the audio stack ([startup.ts](src/shared/audio/startup.ts)) are separate chunks, fetched once through [prefetch.ts](src/app/prefetch.ts): while the browser is idle and when a pointer, touch or focus reaches an entry point (`onIntent` on [ExpressivePressable](src/shared/ui/ExpressivePressable.tsx)). Nothing is prefetched on 2G/3G or Save-Data. Screen styles ship with their screen; the shared sheets are in the entry CSS. [delivery.css](src/app/styles/delivery.css) holds the art URLs (phones get 720 px hero files; the `media` of the preloads in [index.html](index.html) must match), tile placeholder colours, the icon-sheet fallback and the offline strip. The [service worker](public/service-worker.js) is filled in at build time by [precache.ts](build/precache.ts): it stores the page and entry files at install, fetches fonts, the icon sheet, phone art and lazy screens when idle, opens pages network first with a 3 s limit, then the saved page, then an offline page, and keeps /art, /models, /videos and /audio under entry caps. It never touches /api. API failures become plain words and a Retry ([http.ts](src/shared/api/http.ts), the practice table's error panel, [useOnline](src/shared/hooks/useOnline.ts) retries on reconnect). A chapter video that stalls falls back to a message and Continue ([mediaWatchdog](src/shared/helpers/mediaWatchdog.ts)). |
| Typography | [New Rocker](public/fonts/new-rocker-OFL.txt) styles display text and [Stack Sans Notch](public/fonts/stack-sans-notch-OFL.txt) styles body copy and compact controls. [The app shell](index.html) inlines the four `@font-face` rules (both families use `font-display: swap`, so text never goes invisible) and preloads the two Latin WOFF2 files under the same base path. Both fonts use the SIL Open Font License. |

React 19 drives the interface. TypeScript 7 checks it, Vite 8 builds it, and Three.js with React Three Fiber renders the scenes. Build targets retain Chrome and Edge 107, Firefox 104, and Safari 16. For feature work, start in `src/features/<feature>/`. Keep cross-feature game types in [domain](src/domain) and shared transport, UI, and scene utilities in [shared](src/shared). Check the [lockfile](bun.lock) and upstream migration guidance before changing tooling.

## Artwork and models

Original static theme models live in [public/models](public/models). The stage animates named meshes including `Card` and `Prop`. Published seasonal rigs use named Idle, Strike, Victory, and Transform clips. To rebuild the procedural assets from the repository root:

```sh
python scripts/generate-theme-models.py
python scripts/rig-season-models.py
python scripts/generate-grimoire-models.py
```

Verify scale, framing, animation, and audio on a target phone after replacing media. Keep approval and licensing records for published assets.

### Music and announcer

Music is an original generative score in [music.ts](src/shared/audio/music.ts). It uses D minor at 96 BPM and grows more intense as the match gets closer. To use recorded music instead, put licensed files in `public/audio/music/` and list them in [musicTracks.ts](src/shared/audio/musicTracks.ts). Do not add music or sound effects ripped from an anime or another game.

The announcer clips in [public/audio/announcer](public/audio/announcer) are original lines in an original voice, rendered once with Gemini TTS by the backend's `scripts/generate_announcer.py`. They are Opus files of about 12 KB each. To convert new WAV renders, run `ffmpeg -i line.wav -c:a libopus -b:a 32k line.ogg`. Lines are never generated during a match.

See [docs/performance.md](docs/performance.md) for the motion and loading rules, and why Rust, WASM, and threads do and don't help. See [docs/design-review.md](docs/design-review.md) for the screen review, and [docs/game-improvements.md](docs/game-improvements.md) for the gameplay research and roadmap.

## Verify a change

```sh
bun run typecheck
bun test
bun run build
DONKE_BASE_PATH=/donke/ bun run build
```

The [tests](tests) cover session refresh, contracts, invites, replay indexing, model structure, and screen flows. For deployment changes, open a sample replay under the actual site prefix, load a practice table, and confirm that a live table reconnects after an interruption. The [CI workflow](.github/workflows/ci.yml) checks both root and subfolder builds.
