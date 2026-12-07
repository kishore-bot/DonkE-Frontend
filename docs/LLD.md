# DonkE frontend low-level design

## Source layout

| Path | Responsibility |
|---|---|
| `src/main.tsx` | Mount the app. |
| `src/app/` | The shell: `App.tsx` (navigation and cross-screen state), `screens/`, shell `components/`, `hooks/` and style sheets. |
| `src/features/<feature>/` | One folder per user flow: `auth`, `coach`, `friends`, `home` (3D stage), `online`, `practice`, `profile`, `progress`, `replay`, `season`, `story`, `table`, `voice`. |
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
2. The table enables only cards in the latest `legal_moves`. The hand is sorted by suit, low to high or high to low, and the choice is saved in local storage. A swipe up on a legal card plays it (`features/table/components/SwipeCard.tsx`), and a tap followed by **Play card** does the same. The hook submits the card, the last snapshot version, and a request UUID. An in-flight flag prevents duplicate submissions. The server answers with every bot move that followed, so `usePracticePlayback` shows them one at a time through the shared `useMatchEvents` queue, with seat counts rewound to the move on screen. The hand and the result button wait until playback ends, and **Skip** ends it at once. Sorting is O(n log n) and rewinding is O(n) in the queued moves.
3. Success replaces the view and event batch. If the response is lost, **Retry move** sends the stored command unchanged. **Refresh table** fetches the authoritative snapshot and clears the pending selection.
4. A terminal outcome displays the result and offers a new session using the current setup.

## Online lifecycle

1. Google supplies an ID token. The frontend exchanges it for a player session and fetches the profile. The lobby polls queue status or room state while active. The search timer uses the `server_now_ms` that the backend sends with a queued or matching status, so a wrong device clock does not skew it. Without that field the timer falls back to the last room's clock offset, or the device clock.
2. A matchmade room gives humans 20 seconds to accept. The server requeues ready solo players and wholly ready parties if a ready check expires. When all humans accept, the room renders a separate 20-second start countdown and its 12-second lock cutoff. The playing room supplies the game ID. The client opens WSS with a short-lived authenticated match ticket.
3. A snapshot with `prepare_until_ms` gives each player 20 seconds to sort their private hand. A 45-second human turn starts after setup. The live table uses the server clock and enables only the current player's legal cards. On reconnect, the latest snapshot restores the table and allows retransmission of an unacknowledged command using the same request UUID.
4. An acknowledged leave frees the player's lobby membership immediately. An unfinished seat passes to a bot and the old live socket cannot reopen. Finished-match receipts remain available from Recent matches, which shows the match mode and recorded placement.

Practice and story keep the hand controls outside the scrolling playfield. The Events panel scrolls independently. Both move transports generate API-compatible request UUIDs on HTTPS, localhost, and development HTTP addresses.

The arena art and character portraits live under `public/art/`. The arena seats and card face are shared by practice and live tables. Each opponent portrait is assigned by position relative to the player's seat and stays stable as the turn changes. Up to four opponents use distinct portraits, including Yami and Luck, and bot results reuse the same assignment. Chat and emotes share the live connection with moves. The server echoes accepted activity as feed entries and answers a subsequent ping, so the client can keep social failures separate from pending card submissions. It keeps the last 30 entries and deduplicates by stream ID after reconnecting.

Live event batches feed a bounded presentation queue (`features/table/hooks/useMatchEvents.ts`, shared with practice), which displays plays, pile pickups, escapes, and timeouts in sequence with text captions. A card stays for 0.75 s and a Strike for 1.8 s. The player's turn opens when the queue is empty. The live hand keeps its Suit, Ascending, Descending and Custom buttons throughout the match and accepts the same swipe. The site has no commentary, generated speech or card sounds. The only audio is an approved character recording, which plays when the player starts it. The backend's commentary endpoints are unused.

A per-tab marker restores the online route after a refresh, then the server resolves the player's current room. The browser saves custom ordering only for the player's most recent match.

The online lobby reads and saves setup at `GET /api/v1/auth/me/play-setup` and `PUT /api/v1/auth/me/play-setup`. A new account submits a trimmed username and a character in the same request. The save includes the season ID returned by the server so a stale form cannot select for the next season. A valid choice persists across devices. The lobby refreshes eligibility after a server rejection, on entry, and while open. An active game can resume across a season boundary. State sync includes the admitted character ID and optional season cast name for each seat, which the live view renders using available portrait art or a crest. The seasonal story progression retains its separate saved cast selection.

Browser live play depends on a backend implementation of `POST /api/v1/games/{id}/ws-ticket` returning `{ "ticket": "..." }`. The frontend offers `donke.v1` and `ticket.<value>` as WebSocket subprotocols. Connect and reconnect still require end-to-end verification with the deployed backend.

The online result also offers participant-only archived replay and decision analysis. The replay feature flattens public event batches in server order and reuses the sample player. A missing archive can be retried after settlement.

## Illustrated game controls

`clover.css` defines the shared game controls and portrait layouts. `CloverHeading`, `CloverIcon`, `CloverAvatar` and `CloverSegments` keep text, actions and decorative art separate. The icon uses one cell of `public/art/clover-icons.png` with an accessible text label supplied by its control. Practice and live results share `MatchPlacements`, which orders escapes from the final snapshot and marks forfeits and remaining hands from the recorded outcome. Live hand preparation switches to labeled sort buttons while preserving the same hand and ordering state through the first turn. The replay speed changes only its playback timer. Coach, Progress and Friends group their existing features into selectable sections.

The built-in image generator produced the [icon atlas](../public/art/clover-icons.png) using the owner's Showcase 6 and Grimoire Trials Showcase 3 as style references. The prompt asked for a transparent, evenly spaced 4 × 4 atlas of beveled fantasy gold symbols with no text, characters, or outer frames. Its rows are clover, book, bull crest and paired clovers. The next rows are robe, spade, wind-ring play and crossed blades, followed by chat, emote, lamp and lock, then crown, fanned cards, clock and coin. The frontend packs the result into a 640 × 640 transparent PNG.

## Signed-in player tabs

The app shell owns the player session. [`shared/session/session.ts`](../src/shared/session/session.ts) saves it in local storage so a reload keeps the player signed in, and follows sign-in and sign-out in other tabs. After a 401, [`shared/api/http.ts`](../src/shared/api/http.ts) refreshes the access token once and retries the request. One refresh runs at a time across tabs (Web Locks), and each replacement is saved before the next refresh, as the backend requires. A rejected refresh signs the player out. The online, coach, progress, friends, and profile features receive the active token through props. The live table reads the latest token for each socket ticket, so a refresh does not drop an open socket. A failed ticket request reports an ended session or missing match, and retries network errors, rate limits and server errors with backoff. The table keeps its sent commands in order, so an error frame from a failed leave does not drop a move that is still waiting for its acknowledgement. Guest views route to Google sign-in. Coach loads answers on demand. Progress and Friends fetch current data on entry and refresh from server responses after writes. Friends indexes fetched head-to-head records by player ID. `ChatPanel` serves both room chat and private friend chat: it polls its channel while open, follows the API's stream cursor and keeps at most 50 messages visible. Friend chat needs the backend channel `friend:{player_id}`, which the server opens only to accepted friends. Room and table chat share the backend's 200-character limit. The squad finale's story button opens the story hub.

## Voice chat

`features/voice` gives the live table (`TableVoice`) and each friend chat (`FriendVoice`) a voice channel. Nothing records or uses the microphone until the player taps **Join voice**. `VoiceCall` sends audio directly between browsers over WebRTC, one connection per other person, so a full table of five needs four connections per player. The backend only lists who is in the channel and passes offers, answers and ICE candidates, which the client collects by polling: every 0.7 seconds while connecting, every 2 seconds in a settled call, and every 4 seconds to show who is talking before joining. When the backend holds an idle poll open (a long poll, set by `DONKE_VOICE_CHAT_POLL_BLOCK_MS`), it returns the instant a message or roster change arrives; the client then re-polls at once instead of waiting, so a settled channel barely polls without slowing the handshake. Of two players, the one with the smaller session ID makes the offer. Each offer starts a numbered link, so late messages for an old connection are ignored, and candidates that arrive early wait for their description. A failed connection, or one unconnected for 15 seconds, is offered again. A session the server dropped joins again with the same microphone. Joining a second channel leaves the first, and the call ends when the table or chat leaves the screen.

Players can mute their own microphone, mute one person, and at the table block or report them. The server removes blocked and moderator-muted players. The browser needs a secure address (`https`, or `localhost` in development) to open the microphone. When the server asks for it (`relay_only`, used for matches with a configured relay), audio goes only through the TURN relay, so players do not learn each other's network address. The tests drive the handshake with [fake devices](../tests/support/voice.ts); real audio needs two browsers.

## Rendering and replay

Practice, story and live tables show the trick with `TrickBoard`, which names who played each card. The replay uses `MatchTable`. `MatchTable` receives confirmed table cards, an event to present, and a version used to restart visual transitions. `CardScene` handles 3D card movement and Vettu collection. The static public sample is read one event at a time. Replay builds a dense frame array and a map of first event occurrences in one pass. Card plays create a new trick array of at most five cards, and other events share the current array. The hero and table use one visibility hook before loading Three.js. The hook listens for viewport, document visibility and motion preference changes. The hero GLB is requested directly by the loader. A failed load falls back to the animated relic. For N events, setup costs O(N) time and space because the trick size is bounded. Rendering the selected frame and jumping to a highlight are O(1).
## Verification

Run `bun install --frozen-lockfile`, then `bun run typecheck`, `bun run test` and `bun run build`. [CI](../.github/workflows/ci.yml) runs the same steps on every push and pull request, and also builds under a subfolder. [`tests/screens.test.ts`](../tests/screens.test.ts) mounts the whole app in a happy-dom document against the [fake backend](../tests/support/backend.ts) and fails on any React console error. It is the only file that creates a DOM, because React keeps references to the first window it loads in. The 3D scenes and Google sign-in need a real browser. Test at a mobile viewport with reduced motion on and off. Exercise practice create, snapshot, hint, play, theme switch, and replay against a locally running backend. Test the live flow separately with two authenticated clients after the ticket endpoint is available.

## Hosting and public files

The local Podman image installs the locked dependencies with Bun and runs Vite on port 5173 with Node.js available for its tooling. Compose defaults to host loopback and mounts the source and public assets for local edits. Windows can use a loopback forward to the WSL interface when NAT requires it. The Vite proxy reaches the separately published backend through `host.containers.internal:8000` by default. [Podman setup](../README.md#podman)

Every file under `public/` is addressed through [`shared/helpers/asset.ts`](../src/shared/helpers/asset.ts), which prefixes Vite's base path. Set `DONKE_BASE_PATH` (for example `/donke/`) to serve the site from a subfolder. `/api` requests and the match socket stay at the root of the origin, so the host forwards them there. Invite paths are read below the base and at the root. Published season media comes from the backend's `/api/v1/story/media/` route and is not affected.

New room share links use the public origin and invite query returned by the API. When the frontend is hosted under a subfolder, it sets the share link path to that subfolder. To keep previously shared root invites and legacy `/join/<code>` links working on a subfolder-only deployment, route them to the app and preserve the invite code.

Character cues and published models are stored with the pack, character and moment they belong to, so a change of character never shows the previous one's line or model while the next loads.

## Seasonal feature

`features/season/schemas/season.ts` validates the public manifest and character choice response. Preview models must be GLBs served under the website's `/models/` directory. `SeasonPanel.tsx` owns the loading, retry and expiry states and refreshes while the story hub is open. The roster resets when its season or player changes. Guests can choose a character for the current preview. Signed-in selections persist through the season character API. The season roster lazy-loads the existing Stage, which honors visibility and reduced-motion preferences. The story hub shows this panel only after **Season challenges and rewards** is opened.

The home and story hub use the shared pressable for spring-style release and optional vibration on supported devices. Both effects honor reduced motion.

## Hero campaign

`CampaignHub` offers Asta and Yuno, each with four chapters in `features/story/helpers/script.ts`. That file holds all dialogue, opponent names, seat counts and difficulty, so a new script or a later season's heroes change data only. A chapter opens `DialogueScene`, where the player reads at their own pace or skips, then starts a practice duel with one bot per named opponent. Escaping clears the chapter and unlocks the next. `CampaignResult` shows the win or loss lines. Progress is stored per hero in the browser and grants no account rewards. Opponents without artwork show their initial. Chapter one of each hero plays its dialogue above the Hage 3D scene.

## Story table and settlement

`features/story/api/attempts.ts` starts a seeded duel and uses the existing practice adapter for moves and resync. Checking Call your Strike adds a flag to the next legal lead and stores the same flag in the pending retry. The server returns availability and the ordered result events. The client uses the pinned character model for Strike previews. Caption text comes from the card events. The final form is a durable ownership record and needs its own rig and transformation clip for playback.

## Story evidence and voice cues

`StoryCoach.tsx` reads engine-scored evidence and rule citations through `features/story/api/coach.ts`. It renders abstention when retrieval finds no supporting rule. `SceneCue.tsx` reads published Strike and victory cues by pack, character and moment. The API selects available English audio before Japanese. A recording never starts by itself. Without audio, the scene shows the approved English caption. Before publication, a Strike shows who picks up the pile.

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

`CampaignStageView` loads the three Hage GLBs only when the live scene is visible. The Hage tower and both actor rigs share a canvas. A dialogue line marked `attack` plays that actor's move, and the actor returns to idle. The stage uses the existing visibility, reduced-motion and error boundaries so the dialogue remains available without WebGL. The online player setup still offers the 27-character roster in `features/story/roster.ts`. [Campaign roster design](STORY_MODE_DESIGN.md)

`StoryScene` resolves the published model once for the mounted pack and character. The scene loader falls back to the bundled GLB if the approved asset cannot load. `StageScene` plays named clips through Three.js AnimationMixer, holds the final transformation pose, and continues to respect the existing viewport and reduced-motion controls. `SceneCue` accepts only relative URLs from the season media API and retains captions if audio fails.

`SeasonPanel` passes the route to story admission. The shared practice adapter receives authoritative objective counters through the usual move and reconnect payload. `SeasonCollection` renders archived chapters and transformation playback from the signed-in collection API. `StoryCoach` loads the finished event projection on demand. Clicking a recorded moment requests an explanation for that exact sequence.

## Asta campaign media

The campaign script selects a stage and fight recording per Asta chapter and identifies the voice clip for each Asta line. Hage uses three bundled GLBs. The Exam, Saussy, and Dungeon reuse the Asta rig with procedural sets and rivals. Chromium records the live stage to seekable VP8 WebM files. The English WAV clips use Windows speech synthesis for the authored game dialogue. The chapter stage follows the current attack cue. An emote command reuses the rig's named animation clips, and each command carries a sequence so a player can replay it. The result screen renders the same location with a victory or defeat cue. Only one live canvas or video mounts in a stage. The live canvas follows the shared visibility and reduced-motion rules. Voice clips are requested on demand and stop when the current dialogue line or screen unmounts. Chapter and voice lookups are constant time.

## Adaptive shell and Progress

App exposes whether a screen owns primary navigation. The shell applies a two-column layout at 720 CSS pixels and reserves the dock clearance in compact scroll regions. The same buttons and accessible current-page state work at both widths. Header and dock styles include a solid fallback for reduced transparency and a system-color treatment for forced colors. Progress groups wallet metrics, achievements and recent results, and reads only the existing Progress response. Native progress meters represent unfinished achievements without extra requests.

## Shared materials and screen coverage

CSS custom properties define matte surfaces, raised controls and glass fallbacks across navigation, screens and overlays. Artwork and match layouts use existing renderers. Reduced transparency removes blur from control layers, and forced colors preserve focus and selected states. Seasonal results and challenge links use the same page, heading and button components as the rest of the app.

## Touch sound routing

The app root handles trusted click and settled change events in the bubble phase. Native and shared buttons use the same routing and opt-out controls and disabled items stay silent. The hand swipe dispatches a card commit cue when the gesture succeeds. The sound pack uses static asset paths and permits partial coverage. One audio element prevents overlapping cues, and each interaction replaces the previous cue. Profile saves the opt-in locally. Playback and preference failures leave the underlying UI action available.

## Compact dock, motion and card faces

The compact dock caps its width and preserves 44 CSS pixel targets. Main scroll regions remain keyboard-focusable while their vertical track is hidden. Each screen selects a character portrait and magic palette. A shared decorative layer uses CSS transform and opacity animations, with a static reduced-motion state. Campaign and match effects follow the selected hero or match theme. Card ranks and suits remain HTML text above a reusable WebP print texture.

## Store and equipped cosmetics

Progress reads each resource with its own loading, error and retry state. A token and request generation keep superseded responses out of the view. Entering the Store or completing a purchase reloads the wallet and catalog. Claiming a reward also reloads the season. Equipped frame, title and card back come from the server catalog. The profile shows the loadout and the hand shows the player's title and card-back swatch. During packed seasons the Store opens the seasonal emote selector. Daily match earnings reset at UTC midnight. The client displays server balances and never computes credits from clicks, chapter flags or replay playback.

The wallet read requires a daily_match_coins object with earned, limit and resets_at alongside coins. Earned is the sum of authenticated player ledger credits of kind match in the same half-open UTC day used by settlement. The summary and balance should be read in one database snapshot. Progress refreshes the wallet at rollover and on returning to the app. If the daily fields are missing or invalid, the balance remains usable and the counter shows an unavailable state.

The blade effect is a self-contained glTF asset with a looping morph animation. Each visible instance has its own mixer and mesh weights. The chapter effect inherits the right-hand bone transform through a Three Fiber portal. The hand uses large rank indices, text-presentation suit symbols and state-specific borders. The replay canvas draws the same ink palette on a high-resolution texture.

The tier-25 and first streak-star emotes retain their season-specific SKUs. Their claim buttons use the matching season, gift kind and key from the player's inbox. A successful claim reloads season emotes, the inbox and account catalog. The table picker reads owned emotes from the catalog and sends their original SKUs through the match socket. Event mantles, sashes and magic are visual. Received reactions resolve the character from the sender's seat.

The event hall can preview either the stored story character or the online setup character. Locked outfit previews are local. A tier or streak claim requires the server inbox entry. Named torso meshes use bind-pose coordinates for the costume fabric and gold trim, so skinned meshes retain the outfit during an animation. A client's online reaction resolves one of at most 30 feed entries and looks up the sender's seat and character art. Cleared permanent chapters also offer celebrations for the chosen campaign hero when the account owns an event emote.

## Arc transitions and event settlement

Guest campaigns save the starter on device when the first duel begins. Signed-in campaigns load GET /campaign/me and submit the selected hero and chapter at practice creation. The account journal verifies chapter order and match settings, and records a clear from the terminal engine result. The chapter list and duel entry use the same access check. A clear can advance only the next uncleared chapter. An existing clear count grants access to that hero during migration. After the last chapter, the result screen can open the next unlocked arc. The check scans the authored heroes, currently two. Existing scene selection and clear counts survive refresh.

The season track reads tier thresholds, coin amounts, cosmetic rewards and perk activation from GET /seasons/current. It reuses the existing tier claim and refreshes the wallet, season and catalog after success. The medal service records a point from verified terminal events for online, practice, campaign and seasonal story, with one unique (player, event, game) entry. Opening, refreshing or replaying a result must never mint currency. Guest saves remain on-device. Account medal earning begins with games created while signed in. At redemption the server checks event and grace dates, character, arc, permanent ownership and medal balance, and grants the SKU or consumable in the same transaction as the medal debit. Concurrent purchases and retry after a lost response must return the committed outcome. The presentation uses the returned character-specific inventory and effect definition.

GET /events/medals supplies account balances and eligible offers for currently earning or redeemable events. POST /events/{season_id}/offers/{sku}/redeem debits medals and grants a coin purse, signature or charm. Every third point adds two bonus medals. At the end of the three-day redemption period, a background task exchanges unused medals for coins.

## Daily login coins

The visible app posts to `/store/daily-login` after sign-in or session restoration and again when the UTC day rolls over. A failed request can be retried. The API locks the account wallet and records a unique ledger reference for the player and UTC date in the same transaction as the credit. It returns the daily amount, whether this request credited it, the wallet balance and the next UTC midnight. Progress reloads the wallet when the claim finishes. Concurrent requests, reloads and lost responses share one credit per account and day. Verify concurrent claims, rollover, guest access and session restoration.
