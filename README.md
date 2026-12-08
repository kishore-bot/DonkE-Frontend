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
| Navigation and identity | [App.tsx](src/app/App.tsx) owns navigation, the player session, and practice state across screens. Campaign, profile, and sample replay load on first visit. [Session handling](src/shared/session/session.ts) coordinates token refresh across tabs. |
| First-visit guide | [Guide](src/features/guide) tours the home screen once per browser: it spotlights each main control inside the app frame with a short note and ends on a practice match. [Steps](src/features/guide/steps.ts) name their target by selector and are skipped when it is absent. How to Play restarts the tour. |
| Practice and story | [usePractice](src/features/practice/hooks/usePractice.ts) keeps the pending move and request ID until acknowledgment. A retry can recover the original result. Story challenges can share a seeded opening. Signed-in players can claim chapter progress and season rewards. |
| Online table | [Online](src/features/online) manages rooms, invites, matchmaking, and the live table. The client obtains a single-use socket ticket and resumes from its last applied sequence. The backend owns legal moves, deadlines, results, and rewards. |
| Replay and rendering | [Replay](src/features/replay) indexes events once and selects frames by index. [Table](src/features/table) presents confirmed game state. WebGL scenes load on demand and respect reduced motion. HTML provides the controls and game feedback. |
| Season content | [Season](src/features/season) validates published manifests. [Story](src/features/story) renders chapters, dialogue, objectives, and transformations. Published media, equipped emotes, and unlocked forms follow server state. |

React 19 drives the interface. TypeScript 7 checks it, Vite 8 builds it, and Three.js with React Three Fiber renders the scenes. Build targets retain Chrome and Edge 107, Firefox 104, and Safari 16. For feature work, start in `src/features/<feature>/`. Keep cross-feature game types in [domain](src/domain) and shared transport, UI, and scene utilities in [shared](src/shared). Check the [lockfile](bun.lock) and upstream migration guidance before changing tooling.

## Artwork and models

Original static theme models live in [public/models](public/models). The stage animates named meshes including `Card` and `Prop`. Published seasonal rigs use named Idle, Strike, Victory, and Transform clips. To rebuild the procedural assets from the repository root:

```sh
python scripts/generate-theme-models.py
python scripts/rig-season-models.py
python scripts/generate-grimoire-models.py
```

Verify scale, framing, animation, and audio on a target phone after replacing media. Keep approval and licensing records for published assets.

## Verify a change

```sh
bun run typecheck
bun test
bun run build
DONKE_BASE_PATH=/donke/ bun run build
```

The [tests](tests) cover session refresh, contracts, invites, replay indexing, model structure, and screen flows. For deployment changes, open a sample replay under the actual site prefix, load a practice table, and confirm that a live table reconnects after an interruption. The [CI workflow](.github/workflows/ci.yml) checks both root and subfolder builds.
