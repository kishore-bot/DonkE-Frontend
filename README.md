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

### Podman

From `DonkE-Frontend`, run with Podman and a Compose provider installed. On Windows, use the same WSL distribution as the backend stack.

```sh
podman compose up --build
```

Open [the frontend](http://localhost:5173). The container includes Bun and Node.js. Vite watches the mounted source and public assets. Rebuild when the lockfile, Vite config, or other files copied into the image change.

If Windows cannot reach the WSL localhost port in NAT mode, find the WSL IPv4 address with `ip -4 addr show eth0`. Start Compose in WSL with `DONKE_FRONTEND_BIND=<WSL-IP> podman compose up -d`. From an elevated PowerShell, forward only Windows loopback to that address using `netsh interface portproxy add v4tov4 listenaddress=127.0.0.1 listenport=5173 connectaddress=<WSL-IP> connectport=5173`. Update the address if WSL changes it. Remove the forwarding rule with `netsh interface portproxy delete v4tov4 listenaddress=127.0.0.1 listenport=5173`.

The sample replay works with the frontend alone. For practice, story, or online play, start the backend separately with its API published on port 8000. The frontend container forwards `/api` HTTP and WebSocket requests to `http://host.containers.internal:8000`. To use a different API URL, enable Google sign-in, or serve from a subfolder, copy [`.env.podman.example`](.env.podman.example) to `.env.podman`, edit the values, and run `podman compose --env-file .env.podman up -d --build`. If you run the frontend on the WSL interface, include the `DONKE_FRONTEND_BIND` override above.

```sh
podman compose run --rm frontend bun run typecheck
podman compose run --rm frontend bun run test
podman compose run --rm frontend bun run build
podman compose down
```

The last build command checks the production bundle inside the container. For deployment, use the static-hosting workflow below. [Podman Compose documentation](https://docs.podman.io/en/latest/markdown/podman-compose.1.html)

### Bun on the host

Install Bun and put Node.js 22.12 or newer on your PATH. This setup was verified with Bun 1.4.5 and Node.js 22.22.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. The bundled replay works on its own. For practice, story, or online play, start [DonkE Backend](https://github.com/kishore-bot/DonkE-Backend) on port 8000. Vite forwards `/api` HTTP requests and WebSocket upgrades there (see `DONKE_API_PROXY`).

Settings for local development live in `.env.dev`, which `bun run dev` reads and Git ignores. Copy `.env.example` to `.env.dev`. For Google sign-in, set `VITE_GOOGLE_CLIENT_ID` to the same Google web client ID configured as `DONKE_GOOGLE_CLIENT_ID` on the backend, and add `http://localhost:5173` to the client's allowed origins. Set `DONKE_API_PROXY` if the backend is not on `http://127.0.0.1:8000`. The dev server uses port 5173 and stops if it is taken, because sign-in origins and the backend's media CORS name that port.

## Test and host

```sh
bun run typecheck
bun run test
bun run build
```

The build type-checks the application and writes static assets to `dist/`. Serve that directory over HTTPS and forward `/api` to DonkE Backend on the same origin, with WebSocket upgrades enabled. `bun run build` does not read `.env.dev`: set `VITE_GOOGLE_CLIENT_ID` in the build environment or in `.env.production.local` when account sign-in is enabled. To serve the site from a subfolder, also set `DONKE_BASE_PATH` (for example `/donke/`) and see [hosting](docs/LLD.md#hosting-and-public-files). Browser-only replay and theme previews can be hosted with static assets alone.

## Code and assets

- `src/app/` is the shell: navigation, screens and styles.
- `src/features/` has one folder per flow, split into `types`, `api`, `schemas`, `hooks`, `helpers` and `components`.
- `src/domain/` and `src/shared/` contain shared game types, transport, session, UI primitives and scene behavior. [Layout rules](docs/LLD.md#source-layout)
- `public/` contains the sample match, theme artwork, and original GLB models. [Model notes](public/models/README.md)
- `tests/` covers adapter contracts, session refresh, invite links, subfolder paths, replay indexing, the models and the main screens.

React and TypeScript drive the interface, Vite builds it, and Three.js with React Three Fiber renders the 3D scenes. The backend Rust engine owns game rules and move scoring. The scene renderer loads when needed and respects the browser’s reduced-motion setting. [Technology notes](docs/FRONTEND_TECH_2026.md) · [Season roadmap](docs/SEASONAL_AI_GAME_PLAN.md)
