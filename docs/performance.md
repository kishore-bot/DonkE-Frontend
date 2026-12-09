# Performance: smooth motion, loading, and where Rust and threads help

## Where jank comes from

DonkE is a turn-based card game. It does very little JavaScript compute per frame. Dropped frames on mid-range phones came from three sources:

1. **Paint and compositing.**
   - `backdrop-filter` blurs of 14–22 px on panels that scroll.
   - Large animated shadows and filters.
   - The guide spotlight transitioning `top`, `left`, `width`, and `height`. Those are layout properties, so every frame ran layout.
2. **React re-renders on hot paths.**
   - Card drag updated React state on every `pointermove`.
   - The match clock re-rendered every 200 ms.
3. **Loading.**
   - Lazy screens showed bare text while their chunk loaded.
   - The hero art was found only after the script ran.
   - A tab left open across a deploy asked for chunks that no longer existed.

None of this is compute-bound. Moving game logic to Rust or WASM would not remove any of it.

## Rules the client now follows

- **Animate only `transform` and `opacity`.**
  - The guide spotlight moves with `translate3d`.
  - The dragged card lifts through a CSS variable (`--lift`) written outside React.
  - `will-change` is set only while something is moving, such as `[data-dragging]` or the active mana loops.
- **Blur less.**
  - Panel blur is 8–12 px.
  - Panels inside scrolling content use a solid material instead.
- **Tick on the second.** [useMatchClock](../src/features/online/hooks/useMatchClock.ts) schedules one timeout aligned to the next second boundary instead of a 200 ms interval.
- **Screen changes use no View Transition.** Snapshotting the whole page cost 50–150 ms frames per tab change at phone speed (measured December 2026, 4× CPU throttle). The arriving screen slides in by itself with a CSS entrance on its scroll region, and its sections follow 45 ms apart ([motion.css](../src/app/styles/motion.css), direction from [useScreen](../src/app/hooks/useScreen.ts)). Reduced motion turns the entrance off.
- **The home 3D sword is optional work.** It starts only after the screen settles and the browser is idle, draws at the display's full refresh rate (60, 90 or 120 Hz) and steps down to a fixed 30 fps for the rest of the visit when frames keep arriving late, skips antialiasing on dense screens, and is left out on slow links and on phones with under 4 GB of memory or 4 cores ([SwordBackdrop](../src/features/home/components/SwordBackdrop.tsx), [device.ts](../src/shared/helpers/device.ts)).
- **Loading.**
  - Lazy screens show a [ScreenSkeleton](../src/shared/ui/ScreenSkeleton.tsx).
  - Likely next screens are prefetched while the browser is idle ([prefetch.ts](../src/app/prefetch.ts)).
  - `index.html` preloads the hero art and paints the realm colour from the first frame.
  - Every image decodes asynchronously.
  - A stale-chunk error after a deploy reloads the page once (`vite:preloadError` in [main.tsx](../src/main.tsx)).
- **Caching** (served by Caddy).
  - Hashed files under `/assets/` are `immutable` for a year.
  - A missing asset returns 404 rather than `index.html`.
  - `index.html` itself is `no-cache`, so a deploy is picked up on the next visit.

## Threads (Web Workers)

| Use | Verdict |
| --- | --- |
| Replay indexing ([timeline.ts](../src/features/replay/helpers/timeline.ts)) and parsing large JSON | Worth it once replays grow past a few hundred events. Use `new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })`; Vite bundles it. Today's sample takes well under a frame, so this is not done yet. |
| Three.js scenes through `OffscreenCanvas` | Deferred. The scenes already render on demand (`frameloop="demand"`) and are idle most of the time. |
| Audio | Already off the main thread: Web Audio renders on its own thread. The client only schedules notes ahead of time. |

## Rust → WebAssembly

The game engine is already Rust (`DonkE-Backend/engine`). A `wasm-bindgen` build of the same crate could run practice matches entirely in the browser:

- **Gains:**
  - Instant bot moves.
  - Offline practice.
  - No lost state at all on screen lock.
  - Optimistic move prediction for live tables, with the server still deciding.
- **Costs:**
  - A WASM build in CI.
  - An estimated 150–400 KB gzipped, still to be measured.
  - The bot logic becomes public.
- **Recommendation:** a later, practice-only experiment. Online play stays server-authoritative.

**SharedArrayBuffer and WASM threads** need the `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy` headers, and COOP `same-origin` breaks the Google Sign-In popup. They are not recommended. Single-threaded WASM inside a Worker is enough for a card engine.

## Backend changes for a smoother client

| Change | Why |
| --- | --- |
| Socket reader uses blocking `XREAD` (1 s block) on the event and feed streams, in its own task | Pushes reached the phone up to 300 ms late with the old poll. Now they arrive as soon as Redis has them, with fewer Redis calls. |
| Away grace for live seats (`DONKE_MATCH_AWAY_GRACE_SECONDS`, default 180) | A locked phone is still auto-played when its turn times out, but those timeouts don't count toward handing the seat to a bot. |
| `DELETE /practice/{id}` and reclaiming idle sessions (`DONKE_PRACTICE_IDLE_RECLAIM_SECONDS`, default 120) | Leaving a practice match frees its slot. Players behind a shared carrier IP were locked out after a few abandoned games. |
| `GET /practice/{id}` refreshes `touched_at` | A resumed table counts as active and is not reclaimed. |

These were considered and not done:

- **The `play` engine call already releases the GIL** (`py.detach`). Moving the view and restore calls to threads would add overhead for microsecond-long calls.
- **`ORJSONResponse` is deprecated in current FastAPI.** FastAPI's default JSON response is fast enough for these payloads.
- **The `active_session` cache was skipped.** A cache could keep serving a banned or changed profile until it expired. That correctness risk outweighs one indexed query.
