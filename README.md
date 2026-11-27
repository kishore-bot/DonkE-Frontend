# DonkE Mobile Web

DonkE brings Kazhutha, Kerala’s card game, to an animated anime-style table in a mobile browser. The goal is to empty your hand before you become the Donkey. A Strike can send the trick’s pile to another player.

[Recorded mobile walkthrough](docs/donke-mobile-demo.webm) · [High-level design](docs/HLD.md) · [Low-level design](docs/LLD.md)

## What you can try

- **Sample match.** Open **Watch a sample match** to replay a bundled game without signing in or running the backend. Step through the turns and jump to a Strike.
- **Practice and story.** With the backend running, play against bots or start a seeded story duel when a season is active. Sign in to save your progress, choose a seasonal character, claim rewards, and equip and preview 3D emotes.
- **Online play.** Sign in to create or join a room, enter matchmaking, and reconnect to a live table. Finished matches expose participant results and replays.
- **Coach and progression.** Ask rules questions, review rival choices, and inspect season objectives. Qualifying story Strikes show the game engine’s decision evidence and play the emote equipped when the duel started.

## Product guides

[Game](https://github.com/kishore-bot/DonkE-Backend/blob/dev-deploy/docs/GAME.md) · [AI](https://github.com/kishore-bot/DonkE-Backend/blob/dev-deploy/docs/AI.md) · [App](https://github.com/kishore-bot/DonkE-Backend/blob/dev-deploy/docs/APP.md) · [Admin](https://github.com/kishore-bot/DonkE-Backend/blob/dev-deploy/docs/ADMIN.md)

## Local setup

Install Bun and put Node.js 22.12 or newer on your PATH. This setup was verified with Bun 1.4.5 and Node.js 22.22.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. The bundled replay works on its own. For practice, story, or online play, start [DonkE Backend](https://github.com/kishore-bot/DonkE-Backend) on port 8000. Vite forwards `/api` HTTP requests and WebSocket upgrades there.

For Google sign-in, copy `.env.example` to `.env.local` and set `VITE_GOOGLE_CLIENT_ID` to the same Google web client ID configured as `DONKE_GOOGLE_CLIENT_ID` on the backend. Add your website origin in the Google client settings.

## Test and host

```sh
bun test
bun run build
```

The build type-checks the application and writes static assets to `dist/`. Serve that directory over HTTPS and forward `/api` to DonkE Backend on the same origin, with WebSocket upgrades enabled. Set the Google client ID before building when account sign-in is enabled. Browser-only replay and theme previews can be hosted with static assets alone.

## Code and assets

- `src/features/` contains screens, feature-specific state, and API adapters.
- `src/domain/` and `src/shared/` contain shared game types, transport, and scene behavior.
- `public/` contains the sample match, theme artwork, and GLB models. The current models use procedural animation. [Model notes](public/models/README.md)
- `tests/` covers adapter contracts, invite links, and replay indexing.

React and TypeScript drive the interface, Vite builds it, and Three.js with React Three Fiber renders the 3D scenes. The backend Rust engine owns game rules and move scoring. The scene renderer loads when needed and respects the browser’s reduced-motion setting. [Technology notes](docs/FRONTEND_TECH_2026.md) · [Season roadmap](docs/SEASONAL_AI_GAME_PLAN.md)
