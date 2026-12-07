# DonkE frontend high-level design

DonkE is a portrait-first React and TypeScript website built with Vite. The approved visual layout uses browser controls, CSS and the typed feature modules. A guest can run a real practice match against the backend or replay a bundled game without signing in. A signed-in player can use REST for the lobby and a WebSocket for live play when the deployed backend supports the browser ticket contract.

Every screen runs in the same phone-sized canvas. Wider displays leave black bars around it. The Black Clover home and arena illustrations are separate layers beneath the interactive controls and match state. The game screens use the illustrated DonKE controls, public art, and a shared sprite for decorative icons. Matchmaking, hand preparation, recovery and results each show the phase reported by the existing game services.

```mermaid
flowchart LR
    User["Mobile browser"] --> Shell["React app shell"]
    Shell --> Practice["Practice and result"]
    Shell --> Online["Sign-in, lobby, live match"]
    Shell --> Replay["Sample replay"]
    Practice --> Table["Shared HTML and WebGL table"]
    Online --> Table
    Replay --> Table
    Practice -->|"HTTPS /api/v1"| Backend["DonkE Backend"]
    Online -->|"HTTPS + WSS"| Backend
    Replay -->|"Public events only"| Sample["Static replay asset"]
    Table --> Scene["Three.js / React Three Fiber"]
```

## Architectural decisions

- **Server-owned live match phases.** Matchmaking seats human players as unready, with a deadline to accept the match. The live client follows the room start and lock timestamps, then lets each player sort their private hand during preparation. Live turns use the server deadline. A browser refresh reopens an active match and restores its hand order. Leaving clears the player's lobby membership so they can search again while the previous match continues.
- **Feature-first React with view models where needed.** UI sits beside the state and API adapters for its user flow. The practice hook orchestrates session changes and command retries. The shell composes screens and keeps the practice session alive while switching screens or themes.
- **Peer-to-peer voice.** Table and friend voice chat send audio between browsers with WebRTC. The backend authorizes the channel and relays connection messages only, and an optional TURN relay carries audio where a direct path is blocked. The microphone opens only after the player joins.
- **Server-authoritative gameplay.** The frontend shows the hand, legal moves, and outcomes from server snapshots. It uses event history for presentation and replay. It never computes legality or resolves a real trick.
- **Shared match presentation.** Practice, the prologue, seasonal story duels, and live matches share an illustrated arena, character seats, and a fixed hand dock. The current turn, card eligibility, countdown, and exit remain visually separate. Live chat and emotes use the server's filtered side feed. Practice retains its existing hint action.
- **Separate presentation and game state.** React and HTML own controls, labels, focus, and status. WebGL is a lazy-loaded presentation layer. It mounts when a scene enters the viewport and the document is visible. With reduced motion, the site uses HTML and leaves the renderer unloaded.
- **Same-origin delivery.** Static frontend bundles and model assets can be hosted independently of backend compute, at the root of a site or in a subfolder (`DONKE_BASE_PATH`). New room share links use that path and the public origin supplied by the API. The deployed website routes `/api/v1` to FastAPI and forwards WebSocket upgrades. Local Vite proxies the same path. Google sign-in requires the configured web client ID.
- **State ownership.** The player session is saved in local storage so a reload keeps the player signed in, and the visual theme is saved there too. Practice and story match capabilities stay in memory. The sample replay contains public events only.

Backend is a separate ownership boundary. Record integration changes on the frontend side and leave backend files to their owner. [Low-level design](LLD.md)

## Seasonal landing and cast

Home opens the Black Clover story hub. The player picks Asta or Yuno, reads each chapter's scene and plays it as a duel on the authoritative practice service. This campaign works for guests and outside a season, and its progress stays in the browser. The first season follows Black Clover. Later seasons are planned around other series, and the campaign script is data so a season can replace it.

The same hub opens **Season challenges and rewards**, which reads the public active season manifest. Signed-in character choices use authenticated endpoints, and the season feature renders the schedule, roster and server-backed story duels. Theme preferences stay independent of the server's season and cast.

## Story duels and rewards

The active cast opens a story duel from Home. Story admission fixes the season, character and encounter. The practice transport keeps move submission, hints and retry behavior in one place. After the final move, the result screen confirms first-clear rewards with the account and attempt credentials. The cast panel shows awakening eligibility from the season progression API.

## Story coach and published dialogue

The finished story screen uses the attempt capability to read a rival decision and cited rules. Rust owns move scoring. Gemini can select a rival intent when the player enables it. The signed-in roster displays the server's awakening prerequisite path and claim deadline. Home can surface an earned form from the past season during its grace period. The admin console advances approved character dialogue separately from the match. Public cue lookups use the attempt's pinned pack.


## Shared challenges and browser invites

A result card can generate a signed 30-day challenge link. Opening it in the mobile browser loads the historical pack and starts the same authored opening with the same rival policy. The recipient gets a fresh attempt and can compare their result with the shared summary. New room invites point to the browser lobby. The shell uses native HTML buttons, scroll regions and a dialog for its rules.

## Online season rollover and results

Online play requires a completed player setup. New accounts choose a username and character after Google sign-in. Returning players with an established username choose once per active season, using the permanent roster or the published season cast. The server checks room admission, party and solo matchmaking, and the start of each match. A match keeps the characters selected at admission for every participant.

The live match carries its admission season and pack through WebSocket reconnects and replay. PostgreSQL stores the final receipt for each participant after the reward transaction completes. The online result screen and recent matches in Progress use the same result component and can reopen the replay.

## Season rewards and squad finale

Progress reads earned packed-season rewards across the current and grace windows. Friends enrolls the current party and displays aggregate squad progress. The backend records enrollment before the player starts a qualifying duel and awards a gift when the frozen roster completes its clears.

## Story campaign and saved duels

The story hub's season section shows the published season's three chapters and the player's unlocks. The story flow uses the same table, rival coach and result view across all chapters. An authenticated player can reopen the latest saved attempt or an unclaimed result after returning to the site and signing in.

## Seasonal emotes and standout Strikes

Players buy emotes in the Progress store and equip owned emotes beside the character roster in Play. The account owns the saved choice. Story admission fixes that selection for the duel. After an eligible finished duel, the result can show the Rust review and the pinned character's celebration. Guest and shared challenges keep their existing result flow.

## Season content and presentation

Version 2 packs select a chapter objective at admission. The Arena requires a called Strike and escape. Voyage offers Reef and Storm with different objectives. Profile lists cleared past chapters and earned transformations. The backend confirms ownership and rewards. Archived chapters run as unranked story attempts.

The admin review flow publishes rigs and recorded performances through private object storage. The web scene resolves the approved model by pack and character and falls back to a bundled rig. Both bundled rigs are original generated models with skinning and named animation clips. New packs resolve English audio, Japanese audio, and then captions. Story coach citations open individual public events from the finished attempt.

## Asta campaign presentation

Each of Asta's four chapters owns its fight recording, live 3D setting, and dialogue voice clips. The four recordings use the live scene renderer. The frontend bundles these assets and keeps the existing practice duel and chapter unlock flow. Entry and result screens share the same scene renderer. Voice and video start on request. Written dialogue and the duel controls stay available when media fails or the device disables WebGL animation.

## Adaptive navigation and presentation

Primary screens share one navigation component. It sits above the scrolling content as a dock on phones and occupies its own column on wider screens. Navigation and profile controls use translucent materials. Progress data uses matte surfaces with a separate artwork layer. Match screens keep their portrait layout.

## App-wide visual materials

One presentation system provides an opaque content layer and a raised control layer. Campaign scenes and the match table remain independent rendering surfaces. Shared materials cover navigation, control docks, dialogs and page actions without changing game or network state.

## Touch sound feedback

The optional sound pack maps short, locally bundled clips to direct UI actions. One playback channel serves buttons, selection controls and card gestures. Visible feedback and existing haptics remain available without the pack. Players enable touch sounds in Profile, independently of voice chat and story media.

## Character art and lightweight effects

The compact dock leaves the content and controls within thumb reach. Character artwork and magic effects belong to the scene layer, which shares the existing art library. Cards keep real rank and suit labels above one shared paper texture.

## Player economy

The server owns coin balances, purchase eligibility and equipped items. Progress loads wallet, achievements, season and catalog independently so players can spend coins during an achievements outage. The signed-in player's catalog also supplies the local profile and hand appearance.

Progress Overview shows daily online match earnings beside the wallet balance. The wallet read supplies the match ledger total, payout limit and next UTC day boundary. Purchases and other rewards affect the balance independently. The browser formats the boundary in the player's local time zone.

The home illustration and Asta's campaign rig share an animated blade-flame GLB. Home composites it over the painted sword. Campaign scenes attach it to the actor's sword hand. The visibility gate keeps decorative rendering offscreen and reduced-motion screens retain the underlying artwork. Glass panels use the same elevation and focus rules across the app, with opaque card faces for rank and suit contrast.

Event emotes follow the selected seasonal character in the event hall and the sender's seated character at the online table. Players claim rewards from the existing season inbox contract. The server validates cosmetic ownership when equipping and sending. All participants render the same costume and power effect from the confirmed emote and seat identity.

## Character arcs and medal events

The permanent campaign lets a player choose a starting hero. Starting the first chapter commits that choice on this device. Completing the arc opens the other hero and preserves cleared chapters for replay. Existing started arcs remain available after upgrading.

Progress and the Store use the current season response for points, milestones, earned coins and active perks. Claims go through the existing reward service. The medal event adds a distinct completion point per finished game, a milestone track, event medals to spend, a character-specific shop and a time-limited redemption window. This follows the two-currency structure of [Supercell’s medal event](https://supercell.com/en/games/clashofclans/blog/news/equipment-blast-medal-event/). The account service settles completions and purchases. Signed-in story arcs use the account journal. Guest arcs continue using the device save.

## Daily login coins

Opening the game with a signed-in account awards 10 spendable coins on the first visit of each UTC day. The account wallet owns this reward across devices. Home reports the reward and the next reset in local time. The award is independent of seasons, matches and medals.
