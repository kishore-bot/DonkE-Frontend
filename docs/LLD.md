# DonkE frontend low-level design

## Source layout

| Path | Responsibility |
|---|---|
| `src/main.tsx` | Mount the app. |
| `src/app/` | The shell: `App.tsx` (navigation and cross-screen state), `screens/`, shell `components/`, `hooks/` and style sheets. |
| `src/features/<feature>/` | One folder per user flow: `auth`, `coach`, `commentary`, `friends`, `home` (3D stage), `online`, `practice`, `profile`, `progress`, `replay`, `season`, `story`, `table`. |
| `src/domain/` | Transport- and React-free game types and card, story and emote rules shared across features. |
| `src/shared/` | `api/http.ts`, `session/`, `ui/` primitives, `theme/`, `scene/` (error boundary and visibility), shared helpers, hooks and schemas. |

Inside a feature, each kind of code has its own folder. A feature has only the folders it needs.

| Folder or file | Contents |
|---|---|
| `types.ts` | The feature's data shapes. |
| `api/` | HTTP and WebSocket calls, one file per resource. No React. |
| `schemas/` | Runtime validators that turn unknown JSON into types, or reject it. |
| `hooks/` | State and effects, including polling and the live match socket. |
| `helpers/` | Pure functions and constants. |
| `components/` | React components, one per file. |

Imports name the file that defines the symbol; there are no barrel `index` files. `app` imports features. Features import `domain`, `shared` and, where flows meet, another feature's components, types, API calls or schemas. `shared` and `domain` never import features, and features never import `app`. `App.tsx` imports the style sheets in cascade order: base, feature sheets, then shell overrides.

## Practice lifecycle

1. The illustrated setup offers two to five seats and three difficulty levels. It passes the selection to the app. The practice hook creates the session and stores its ID, bearer token, snapshot, and events.
2. The table enables only cards in the latest `legal_moves`. On click, the hook submits the selected card, the last snapshot version, and a request UUID. An in-flight flag prevents duplicate submissions.
3. Success replaces the view and event batch. If the response is lost, **Retry move** sends the stored command unchanged. **Refresh table** fetches the authoritative snapshot and clears the pending selection.
4. A terminal outcome displays the result and offers a new session using the current setup.

## Online lifecycle

1. Google supplies an ID token. The frontend exchanges it for a player session and fetches the profile. The lobby polls queue status or room state while active. The search timer uses the `server_now_ms` that the backend sends with a queued or matching status, so a wrong device clock does not skew it. Without that field the timer falls back to the last room's clock offset, or the device clock.
2. A matchmade room gives humans 20 seconds to accept. The server requeues ready solo players and wholly ready parties if a ready check expires. When all humans accept, the room renders a separate 20-second start countdown and its 12-second lock cutoff. The playing room supplies the game ID. The client opens WSS with a short-lived authenticated match ticket.
3. A snapshot with `prepare_until_ms` gives each player 20 seconds to sort their private hand. A 45-second human turn starts after setup. The live table uses the server clock and enables only the current player's legal cards. On reconnect, the latest snapshot restores the table and allows retransmission of an unacknowledged command using the same request UUID.
4. An acknowledged leave frees the player's lobby membership immediately. An unfinished seat passes to a bot and the old live socket cannot reopen. Finished-match receipts remain available from Recent matches, which shows the match mode and recorded placement.

Practice and story keep the hand controls outside the scrolling playfield. The Events panel scrolls independently. Both move transports generate API-compatible request UUIDs on HTTPS, localhost, and development HTTP addresses.

The arena art and character portraits live under `public/art/`. The arena seats and card face are shared by practice and live tables. Each opponent portrait is assigned by position relative to the player's seat and stays stable as the turn changes. Up to four opponents use distinct portraits, including Yami and Luck, and bot results reuse the same assignment. Chat and emotes share the live connection with moves. The server echoes accepted activity as feed entries and answers a subsequent ping, so the client can keep social failures separate from pending card submissions. It keeps the last 30 entries and deduplicates by stream ID after reconnecting.

Live event batches feed a bounded presentation queue, which displays plays, pile pickups, escapes, and timeouts in sequence. Captions remain readable while the optional audio queue uses commentary clips when available and device speech as a fallback. Card sounds and commentary run independently of the server turn clock.

A per-tab marker restores the online route after a refresh, then the server resolves the player's current room. The browser saves custom ordering only for the player's most recent match and saves commentary preference per player. When a browser requires a new interaction for audio, the next table click or **Resume commentary** enables playback.

The online lobby reads and saves setup at `GET /api/v1/auth/me/play-setup` and `PUT /api/v1/auth/me/play-setup`. A new account submits a trimmed username and a character in the same request. The save includes the season ID returned by the server so a stale form cannot select for the next season. A valid choice persists across devices. The lobby refreshes eligibility after a server rejection, on entry, and while open. An active game can resume across a season boundary. State sync includes the admitted character ID and optional season cast name for each seat, which the live view renders using available portrait art or a crest. The seasonal story progression retains its separate saved cast selection.

Browser live play depends on a backend implementation of `POST /api/v1/games/{id}/ws-ticket` returning `{ "ticket": "..." }`. The frontend offers `donke.v1` and `ticket.<value>` as WebSocket subprotocols. Connect and reconnect still require end-to-end verification with the deployed backend.

The online result also offers participant-only archived replay and decision analysis. The replay feature flattens public event batches in server order and reuses the sample player. A missing archive can be retried after settlement.

## Illustrated game controls

`clover.css` defines the shared game controls and portrait layouts. `CloverHeading`, `CloverIcon`, `CloverAvatar` and `CloverSegments` keep text, actions and decorative art separate. The icon uses one cell of `public/art/clover-icons.png` with an accessible text label supplied by its control. Practice and live results share `MatchPlacements`, which orders escapes from the final snapshot and marks forfeits and remaining hands from the recorded outcome. Live hand preparation switches to labeled sort buttons while preserving the same hand and ordering state through the first turn. The replay speed changes only its playback timer. Coach, Progress and Friends group their existing features into selectable sections.

The built-in image generator produced the [icon atlas](../public/art/clover-icons.png) using the owner's Showcase 6 and Grimoire Trials Showcase 3 as style references. The prompt asked for a transparent, evenly spaced 4 × 4 atlas of beveled fantasy gold symbols with no text, characters, or outer frames. Its rows are clover, book, bull crest and paired clovers. The next rows are robe, spade, wind-ring play and crossed blades, followed by chat, emote, lamp and lock, then crown, fanned cards, clock and coin. The frontend packs the result into a 640 × 640 transparent PNG.

## Signed-in player tabs

The app shell owns the player session. [`shared/session/session.ts`](../src/shared/session/session.ts) saves it in local storage so a reload keeps the player signed in, and follows sign-in and sign-out in other tabs. After a 401, [`shared/api/http.ts`](../src/shared/api/http.ts) refreshes the access token once and retries the request. One refresh runs at a time across tabs (Web Locks), and each replacement is saved before the next refresh, as the backend requires. A rejected refresh signs the player out. The online, coach, progress, friends, and profile features receive the active token through props. The live table reads the latest token for each socket ticket, so a refresh does not drop an open socket. A failed ticket request reports an ended session or missing match, and retries network errors, rate limits and server errors with backoff. The table keeps its sent commands in order, so an error frame from a failed leave does not drop a move that is still waiting for its acknowledgement. Guest views route to Google sign-in. Coach loads answers on demand. Progress and Friends fetch current data on entry and refresh from server responses after writes. Friends indexes fetched head-to-head records by player ID. Room chat follows the API's stream cursor and keeps at most 50 messages visible. Room and table chat share the backend's 200-character limit. The squad finale's story button opens the story hub.

## Rendering and replay

`MatchTable` receives confirmed table cards, an event to present, and a version used to restart visual transitions. `CardScene` handles 3D card movement and Vettu collection. The static public sample is read one event at a time. Replay builds a dense frame array and a map of first event occurrences in one pass. Card plays create a new trick array of at most five cards, and other events share the current array. The hero and table use one visibility hook before loading Three.js. The hook listens for viewport, document visibility and motion preference changes. The hero GLB is requested directly by the loader. A failed load falls back to the animated relic. For N events, setup costs O(N) time and space because the trick size is bounded. Rendering the selected frame and jumping to a highlight are O(1). Narration derives its language from the theme. It can use an installed matching device voice after a tap and always renders the caption for supported moments.

## Verification

Run `bun install --frozen-lockfile`, then `bun run typecheck`, `bun run test` and `bun run build`. [CI](../.github/workflows/ci.yml) runs the same steps on every push and pull request, and also builds under a subfolder. [`tests/screens.test.ts`](../tests/screens.test.ts) mounts the whole app in a happy-dom document against the [fake backend](../tests/support/backend.ts) and fails on any React console error. It is the only file that creates a DOM, because React keeps references to the first window it loads in. The 3D scenes and Google sign-in need a real browser. Test at a mobile viewport with reduced motion on and off. Exercise practice create, snapshot, hint, play, theme switch, and replay against a locally running backend. Test the live flow separately with two authenticated clients after the ticket endpoint is available.

## Hosting and public files

The local Podman image installs the locked dependencies with Bun and runs Vite on port 5173 with Node.js available for its tooling. Compose defaults to host loopback and mounts the source and public assets for local edits. Windows can use a loopback forward to the WSL interface when NAT requires it. The Vite proxy reaches the separately published backend through `host.containers.internal:8000` by default. [Podman setup](../README.md#podman)

Every file under `public/` is addressed through [`shared/helpers/asset.ts`](../src/shared/helpers/asset.ts), which prefixes Vite's base path. Set `DONKE_BASE_PATH` (for example `/donke/`) to serve the site from a subfolder. `/api` requests and the match socket stay at the root of the origin, so the host forwards them there. Invite paths are read below the base and at the root. Published season media comes from the backend's `/api/v1/story/media/` route and is not affected.

New room share links use the public origin and invite query returned by the API. When the frontend is hosted under a subfolder, it sets the share link path to that subfolder. To keep previously shared root invites and legacy `/join/<code>` links working on a subfolder-only deployment, route them to the app and preserve the invite code.

Character cues and published models are stored with the pack, character and moment they belong to, so a change of character never shows the previous one's line or model while the next loads.

## Seasonal feature

`features/season/schemas/season.ts` validates the public manifest and character choice response. Preview models must be GLBs served under the website's `/models/` directory. `SeasonPanel.tsx` owns the loading, retry and expiry states and refreshes while the story hub is open. The roster resets when its season or player changes. Guests can choose a character for the current preview. Signed-in selections persist through the season character API. Both the roster and relic showcase lazy-load the existing Stage, which honors visibility and reduced-motion preferences.

The home and story hub use the shared pressable for spring-style release and optional vibration on supported devices. Both effects honor reduced motion. The story hub loads relics through the same root-aware asset resolver as seasonal characters. The prologue uses the normal practice move transport and its own story introduction and ending.

## Story table and settlement

`features/story/api/attempts.ts` starts a seeded duel and uses the existing practice adapter for moves and resync. Checking Call your Strike adds a flag to the next legal lead and stores the same flag in the pending retry. The server returns availability and the ordered result events. The client uses the pinned character model for Strike previews. Caption text comes from the card events. Generic device narration tries English, then Japanese. The final form is a durable ownership record and needs its own rig and transformation clip for playback.

## Story evidence and voice cues

`StoryCoach.tsx` reads engine-scored evidence and rule citations through `features/story/api/coach.ts`. It renders abstention when retrieval finds no supporting rule. `SceneCue.tsx` reads published Strike and victory cues by pack, character and moment. The API selects available English audio before Japanese. Without audio, the scene shows the approved English caption. Before publication, a Strike can still use the generic event narrator.

`StoryProgress.tsx` renders the authenticated awakening path supplied by the server. The roster reloads the path when the player saves a new character. The list uses the server's topological order and renders in O(V) time for V steps. The claim button uses the server's eligibility flag and updates ownership from the claim receipt. During grace, Home uses the pending lookup to find the prior season and renders the same guide.

## Shared result contract

The result carries an attempt capability. The share endpoint validates it and signs the season and pack identifiers, selected character, rival policy and a summary of escape status and card plays. The URL carries only the signed challenge code. The receiver starts a new guest attempt at the original opening, with the same pinned content and no ranked or season credit. The card comparison includes the shared summary and the receiver's actual result.

## Online result receipts

`OnlineResult.tsx` reads the authenticated result endpoint and polls for a bounded interval after a match ends. The player can retry if settlement takes longer. The adapter validates the pending and settled shapes before rendering coins, season points, bank coins and the actual MMR change. Older matches can reopen placement and replay even when the archive predates reward receipts. `RecentResults.tsx` loads up to ten match identifiers from the participant index on demand and mounts the same result component.

## Season gift and squad adapters

`SeasonGiftInbox.tsx` uses the gift read endpoint and passes the original act date to weekly claims. It refreshes the inbox and wallet after a successful claim. The store uses the existing equip action for earned cosmetics. `SquadFinale.tsx` derives the enrollment action from the party leader and roster size. The API returns an aggregate count and the viewer's contribution. The client reloads the squad after enrollment, claim, or returning from a story match. Both adapters validate reward amounts and deadlines before rendering.

## Campaign and attempt recovery

`StoryChapters.tsx` renders the chapter schedule and prerequisite states returned by the API. The season roster supplies the currently selected character and optional adaptive-rival preference at entry. The practice hook uses one reset path for new and resumed sessions. On resume it fetches the current server snapshot, restores the chapter and character for the normal table, and keeps the attempt capability in memory. A finished snapshot follows the regular result flow and reads the stored receipt on retry.

## Seasonal emote playback

`EmoteLoadout.tsx` reads and saves an owned SKU, and uses the selected season character to preview it. The story result asks for the review by attempt ID and authenticated account token. `schemas/highlight.ts` validates the version, motion and probabilities before rendering. A JSON null means the review found insufficient evidence. The shared stage plays a matching named GLB animation if present and otherwise moves the model group with a procedural salute, flourish or celebration. The scene uses the existing visibility and reduced-motion gates. Replay increments a local cue key to restart the motion. [Three.js animation playback](https://threejs.org/docs/pages/AnimationMixer.html) · [React Three Fiber rendering guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)

## Seasonal scene playback and replay evidence

The Chapter 1 preview loads its three bundled GLBs only when expanded and visible. The Hage tower and both actor rigs share a canvas. Each actor clones and animates its own skeleton, then returns to idle after its action. The preview uses the existing visibility, reduced-motion and error boundaries so captions remain available without WebGL.

The campaign picker reads a local preference scoped to the guest or signed-in player on this browser, resolves it against the built-in 27-character story roster, and defaults to Asta. Group filtering renders the active squad and leaves the selected character visible. Asta opens the Chapter 1 preview. Other choices show their chapter availability. The seasonal roster continues to use the server's own character selection. [Campaign roster design](STORY_MODE_DESIGN.md)

`StoryScene` resolves the published model once for the mounted pack and character. The scene loader falls back to the bundled GLB if the approved asset cannot load. `StageScene` plays named clips through Three.js AnimationMixer, holds the final transformation pose, and continues to respect the existing viewport and reduced-motion controls. `SceneCue` accepts only relative URLs from the season media API and retains captions if audio fails.

`SeasonPanel` passes the route to story admission. The shared practice adapter receives authoritative objective counters through the usual move and reconnect payload. `SeasonCollection` renders archived chapters and transformation playback from the signed-in collection API. `StoryCoach` loads the finished event projection on demand. Clicking a recorded moment requests an explanation for that exact sequence.
