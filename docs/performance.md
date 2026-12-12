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
- **Loading** (measured December 2026; see the table below).
  - Home is the only screen in the start-up chunk. Every other screen, the rules dialog, the tour, the replay and the audio stack are lazy chunks. Each loader runs once and its promise is shared ([prefetch.ts](../src/app/prefetch.ts)). Lazy screens show a [ScreenSkeleton](../src/shared/ui/ScreenSkeleton.tsx) while they load.
  - The likely next screens are fetched one at a time while the browser is idle, and again when a pointer, touch or focus reaches their entry point (`onIntent` on [ExpressivePressable](../src/shared/ui/ExpressivePressable.tsx)). Nothing is prefetched on 2G/3G or with Save-Data (`mayPrefetch`).
  - Screen styles ship with their screen. The shared sheets stay in the entry CSS, which is loaded without blocking the first paint ([build/styles.ts](../build/styles.ts)); the splash has its own inline styles and stays up until the sheet applies.
  - The splash shows the home hero as a real `<img>` (phones get a 720 px file, the rest 941 px, chosen by the same breakpoint as [delivery.css](../src/app/styles/delivery.css)), so it is fetched from the HTML. The icon sheet (45 KB WebP) is requested right after it. The four `@font-face` rules are inline, so the page has no font stylesheet request. The splash is 2% shorter than the screen because Chrome ignores a full-viewport image when it picks the Largest Contentful Paint.
  - Below-the-fold art (the campaign banner) is requested when it nears the screen ([useSeen](../src/shared/hooks/useSeen.ts)), or once the page is idle on a fast link. Tiles and the banner show their picture's average colour until it arrives.
  - A slow link gets a plain message after 4 s and a Reload button after 10 s; offline says so at once and reloads itself when the connection returns.
  - A stale-chunk error after a deploy reloads the page once (`vite:preloadError` in [main.tsx](../src/main.tsx)).
- **Failures.** A request that gets no answer in 30 s fails with "The server took too long". A dropped connection says "We could not reach DonKE" (never "Failed to fetch"). The practice table shows the message with Retry, and retries by itself when the browser reports `online`. A chapter video that stalls for 10 s falls back to a message and Continue ([mediaWatchdog](../src/shared/helpers/mediaWatchdog.ts)). A small strip shows while the device is offline. If the icon sheet cannot load, a plain mark replaces each icon.
- **Service worker** ([service-worker.js](../public/service-worker.js), filled in at build time by [build/precache.ts](../build/precache.ts)).
  - Install stores the shell: the page, entry script, entry styles and manifest, in a cache named for the build. Each deploy changes the worker's bytes, so the browser installs it, it takes over at once, and the old shell is deleted.
  - When the page is idle on a fast link it asks the worker to store the extras: both Latin fonts, the icon sheet, the phone art, and every lazy screen except the 3D engine (stored the first time it is used).
  - Pages are network first. After 3 s the saved page is used, so a weak signal never leaves a blank tab. With nothing saved, a plain offline page with Retry appears.
  - Hashed `/assets` and fonts come from the cache first. `/art` shows the saved copy and refreshes it. `/models`, `/videos` and `/audio` come from the cache first. Entry caps: art 90, models 30, videos 30, audio 90, hashed files 200, oldest out first. Rename a model, video or audio file when its content changes.
  - Video and audio ask for byte ranges. A cached file answers ranges with 206 slices (Safari needs them). On a first play the whole file is stored quietly afterwards, unless the link is slow.
  - `/api`, `/join` and `/admin` are never touched. Everything works under a subfolder: paths come from the worker's own URL.
- **Caching** (served by Caddy; the [deploy-gcp Caddyfile](../../deploy-gcp/Caddyfile) lives outside this repository, so this is the recommended change to make there).
  - Hashed files under `/assets/` are `immutable` for a year.
  - A missing asset returns 404 rather than `index.html`.
  - `index.html` itself is `no-cache`, so a deploy is picked up on the next visit.
  - Recommended, not yet applied: add these two `handle` blocks before the final `handle`:

    ```caddyfile
    @art path /art/* /icons/*
    handle @art {
    	root * /srv
    	header Cache-Control "public, max-age=86400, stale-while-revalidate=604800"
    	file_server
    }
    @heavy path /models/* /videos/* /audio/*
    handle @heavy {
    	root * /srv
    	header Cache-Control "public, max-age=2592000"
    	file_server
    }
    ```

    Art can be replaced in place, so it revalidates in the background. Models, videos and audio are renamed when they change.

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

## Frontend loading measurements (step B)

Lighthouse mobile, default simulated throttling, median of 3, production build served over HTTP/1.1 by Caddy.

| Metric | Before | After |
| --- | --- | --- |
| Score | 74 | 97 |
| FCP | 1.83 s | 1.22 s |
| LCP | 8.94 s | 2.61 s |
| CLS | 0.008 | 0.008 |
| Startup JS (gzip) | 140 KB transfer | 86 KB entry chunk, 92 KB total JS |
| Home transfer | 1.36 MB | 441 KB |
| Offline start with HTTP cache cleared | blank | usable in 0.45 s |

Slow 3G (400 kbps, 400 ms): first paint 1.0 s, title and tiles with placeholders and icons at about 6.2 s (before: about 8.6 s, icons and tiles empty until about 20 s). Misses: LCP is 0.1 s over its target, and slow-3G usable time is over 4 s because the critical bytes (script, stylesheet, hero, fonts, about 250 KB) take about 5 s at that rate.

## `/videos/fx`: pre-rendered clips

Nine original clips live in `public/videos/fx`. Each has a `.webm` and a `.webp` poster.

- **Overlays** (`vettu-burst`, `escape-glow`, `donkey-reveal`, `finals-crown`) are 720×720 WebM with alpha, about 0.3 to 1.3 MB each. They play once above the table, never more than one at a time.
- **Loops** (`grimoire-idle`, `backdrop-*`) are opaque 1280×720 seamless loops, 0.1 to 0.8 MB each. The backdrop plays only at 768 px and wider, and sits behind the felt at 0.35 opacity.
- **Poster path.** Reduced motion, Save-Data, 2G/3G, a browser without VP9 WebM, Safari overlays and any stalled or errored element show the poster, with a CSS scale-in and fade. The choice is pure logic in [fxMode.ts](../src/shared/helpers/fxMode.ts), and the component is [FxClip](../src/shared/ui/FxClip.tsx).
- **Preload** runs when a table mounts, and only on a good link with motion allowed. It requests `vettu-burst` and `escape-glow` (about 1.6 MB). The result-screen clips load on demand.
- **Service worker cap.** `/videos` keeps 30 entries in [service-worker.js](../public/service-worker.js): nine FX clips, their posters and the chapter videos fit without eviction.
- **Motion rules.** FX CSS moves only opacity and transform. The loops are muted and `playsInline`, and only one overlay is in the DOM at a time.
