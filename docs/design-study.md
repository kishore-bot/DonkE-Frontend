# Design and stack study: Material 3 Expressive motion, Apple Liquid Glass, and the 2026 stack

This study records what DonkE takes from Material 3 Expressive and from Apple's Liquid Glass design. It also notes what the current React, TypeScript, Python, FastAPI and Rust releases change for this codebase. Read it before changing motion, materials or the shared tokens.

**The rule in one line:** DonkE looks like Apple (glass chrome, type hierarchy, depth) and moves like Material 3 Expressive (springs, shape morphing, container transforms). Neither may break the performance budget below.

## 1. Material 3 Expressive

Google's 2025 update to Material 3 has three ideas that matter here.

### 1.1 Motion physics instead of durations

M3 Expressive replaces fixed easing curves with **springs**, described by stiffness and a damping ratio. There are two families:

| Family | Moves | Damping | Feel |
| --- | --- | --- | --- |
| Spatial | position, size, rotation, corner shape | 0.6–0.8 in the expressive scheme | a small overshoot, then a settle |
| Effects | opacity, colour | 1.0 | no overshoot |

Each family has three speeds. **Fast** is for small components such as buttons and switches. **Default** is for medium surfaces such as sheets and cards. **Slow** is for full-screen changes.

**How we implement it, with Apple's timing.** CSS cannot run a spring directly, so `src/app/styles/tokens.css` samples each spring into a `linear()` easing. The springs use Apple's two-number model from the WWDC23 session [Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/): a perceived **duration** and a **bounce**, where stiffness = (2π / duration)² and the damping ratio is 1 − bounce. Apple's defaults sit around half a second, and its `.snappy` preset adds a small bounce. The first round used M3's faster springs (350–570 ms with more overshoot); on a phone they read as abrupt, so December 2026 moved to Apple's slower, calmer settle:

| Token | Duration / bounce | Settles in |
| --- | --- | --- |
| `--md-spring-fast-spatial` (presses, small parts) | 0.35 s / 0.15 | 400 ms |
| `--md-spring-default-spatial` (screens, sheets, cards) | 0.5 s / 0.15 | 570 ms |
| `--md-spring-slow-spatial` (celebrations: the daily reward) | 0.65 s / 0.25 | 760 ms |
| `--md-spring-*-effects` (opacity, colour) | 0.25, 0.35, 0.5 s / 0 | 300, 430, 610 ms |

**Delay, as Apple staggers content.** Parts of a screen that arrive together follow one another by `--md-stagger` (45 ms): the sections of a newly opened screen, the rows of a list, and the coin, amount, balance and button of the daily reward popup.

An exit never overshoots and is faster than the entrance (`--md-exit-easing`). Reduced motion sets every `*-duration` token to 0 ms, so each change lands at once.

### 1.2 Shape morphing

M3 Expressive uses a 35-shape library, and components change shape as their state changes. DonkE uses the smallest useful part of this: **a pressed button tightens its corners** from its resting radius to `--shape-pressed` (10 px) while it scales to 0.96, then springs back. The shape scale is `--shape-xs` (4 px) to `--shape-xl` (28 px), plus `--shape-full`.

### 1.3 Transitions with a direction

- **Shared axis X:** moving between screens slides along the horizontal axis. Going deeper (into a task, or a tab further right) slides in from the right; going back slides in from the left. `navDirection()` in `src/app/hooks/useScreen.ts` picks the direction and writes `data-nav` on `<html>`; the arriving screen's own CSS entrance reads it (no view transition, which was too costly on phones).
- **Sheets and popups rise on springs:** the store purchase sheet rises from the bottom and the daily reward popup springs in with its parts staggered, both through `@starting-style`. A container transform (a view transition from the tapped card) was tried and removed: its full-page snapshot was too costly on phones.
- **Stagger:** rows of a list arrive one after another, 40 ms apart, capped at the eighth row so long lists don't wait.

Source: [M3 motion](https://m3.material.io/styles/motion).

## 2. Apple Liquid Glass (iOS 26, macOS Tahoe 26)

Apple introduced Liquid Glass in June 2025 and calls it its broadest software design update. As of December 2026 I found no separate 2026 update to the Human Interface Guidelines, so Liquid Glass is the current language. What we take from it:

1. **Glass is only for controls that float above content:** tab bars, toolbars, sheets and popovers. Content never sits on glass. In DonkE that means the bottom dock, the home header actions, the purchase sheet, the table HUD and the table dialogs. Lists and cards use the tinted solid `--glass-1`.
2. **Light behaves like light:**
   - Glass bends and saturates what is behind it: `backdrop-filter: blur() saturate(1.6)`.
   - A bright specular rim sits on the top edge, with a soft bounce of colour at the bottom: `--glass-specular`.
3. **Concentric shapes:** inner corners follow the radius of the container, which is why the dock indicator, the dock and the sheet share a family of radii.
4. **Chrome steps back while you read:** the tab bar shrinks into a compact capsule when the player scrolls down and returns on scroll up. This is `data-compact` on `.realm-nav`, set by `useScrollingDown` in `BottomTabs.tsx`.
5. **A clear type hierarchy:** large title, titles 1–3, headline, body, callout, footnote and caption. These are the `--type-*` tokens. Titles use the display face, New Rocker; everything else uses Stack Sans Notch.
6. **Accessibility settings win:**
   - Reduce Transparency swaps every glass surface for its solid fill (`prefers-reduced-transparency`).
   - Increased Contrast and forced colours use system colours.
   - Reduce Motion removes all movement.

Sources: [Liquid Glass overview](https://developer.apple.com/documentation/technologyoverviews/liquid-glass.md), [WWDC25: Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/356/), [the Apple newsroom announcement](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/).

## 3. The performance budget (mid-range Android first)

- Blur is at most 8 px, and only on chrome. There are at most two blurred layers; the dialog takes the second one when it opens.
- Animate only `transform`, `opacity` and colour. The one exception is `border-radius` on a pressed button, which is a single small element.
- Dialogs animate `display` and `overlay` with `transition-behavior: allow-discrete`, so closing animates without JavaScript timers.
- Never put `will-change` on something that isn't moving.

Two fixes in this round came from these rules:
- The guide progress dots grew by animating `width`; they now use `transform: scaleX`.
- The event clasp glow animated `box-shadow`; it now fades the opacity of a glow drawn once.

## 4. The stack in December 2026

| Layer | Version in use | What we use from it |
| --- | --- | --- |
| React | 19.3 (lockfile) | `useEffectEvent` for socket callbacks, `useSyncExternalStore` for the app shell, `flushSync` where a dialog must open in the same frame. `<Activity>` is a candidate for the kept-alive lobby. |
| TypeScript | 7 (native compiler) | Faster `tsc -b`. Strict settings stay on. |
| Vite | 8 (Rolldown) | Code splitting per screen. The three.js chunk is still above 500 kB and is a candidate for a further split. |
| Python | 3.14 | `asyncio.to_thread` for CPU work. Free-threading is not enabled. |
| FastAPI | 0.165 | Lifespan startup, `Annotated` dependencies, Pydantic 2.13 models. |
| Rust | edition 2024, pyo3 0.29 | `py.detach` releases the GIL around engine work. |

## 5. Liquid Glass pass and adaptive layouts (December 2026)

**Glass stays on floating chrome.** The dock, the home header capsule, the table HUD, sheets and dialogs carry the glass. The finals panel gets the same light (bevel, rim, gold halo) on a solid fill, because it holds reading text. Cards, the table and lists never sit on blur.

How the look is built, in `src/app/styles/liquid.css`:
- **Depth:** three stacked shadows (contact, body, ambient) plus a violet or gold halo.
- **Edge light:** `--bevel` puts a bright rim on top, a coloured bounce at the bottom and a soft inner shade on the sides. The edge reads as refracting light without a filter.
- **Lens:** one `::after` highlight is drawn once on each glass element. It gives a gentle refraction highlight inside the same blur budget (at most two layers, 8 px). A `brightness()` backdrop filter was tried and dropped because it caused a layout shift in Lighthouse.
- **Fallbacks:** a solid fill stays the base. Translucency is added only inside `@supports (backdrop-filter)` and `prefers-reduced-transparency: no-preference`. Reduced transparency and forced colours also hide the lens.

**Cards and table.** Card stock has a rim, a diagonal sheen and a layered shadow. Playable cards glow green, the picked card lifts, and the trick is a felt oval with a gilt rim that turns red on a Strike.

**Motion between components, all on the existing spring tokens, transform and opacity only:**
- **Dealing:** the hand flies in from the deck, 38 ms apart (`--deal` on `.swipe-card`).
- **Play:** a card you play springs from its place in your hand to its place on the table (FLIP, `cardFlight.ts`). An opponent's card lands from above.
- **Staggers:** seats, lobby choices, the two columns of a split screen, standings and roster rows arrive one after another, 45 ms apart.
- **Press:** `data-pressing` also brightens the control, so a press answers with light as well as scale.
- **No page transitions.** Reduced motion lands every change at once.

**Adaptive layout rules.**
- **Landscape phones (560 px and wider):** full-bleed, with the field on the left and the hand on the right. Turn-your-phone overlay removed.
- **From 720 px:** a framed shell up to 1440 px; results, lobby and finals room use two columns.
- **Tablet portrait (768 px):** keeps the stacked table with larger cards.
- **Touch and type:** every tap target is at least 44 px (the compact dock capsule scales to 0.9, so its items start at 49 px), and no text is under 12 px.
- **Header:** at 430 px and below, the wordmark gives way to the back button, so the header never overlaps.

## 6. Code review fixes in this round

- **Live match socket:**
  - A reconnect now retires the old socket and removes its handlers before the new one starts.
  - The server closes a replaced socket with code 4409. Before this fix, that close could read as "another device took the seat" and end the match on the player's own phone.
- **Request timeout:** any API call that hears nothing for 30 s fails with a clear message. Before, a stalled purchase locked its sheet.
- **Daily login:** the next claim waits at least a minute. A reset time at or before the server's own time used to retry in a tight loop.
- **Lobby ready check:**
  - Room reads apply even while the player's own action runs; a revision check drops stale ones.
  - The lobby refreshes as soon as the tab is visible, focused or back online.
  - This is the "no one is ready" report: the data was stale, not miscounted.
- **Ready lock:** the room locks at the server's exact cutoff (`useReached`), not up to a second later.
- **Backend:**
  - Fair-play scoring runs off the event loop, so the lease heartbeat keeps running.
  - A cancelled media upload still removes its stored object.
  - An `assert` used as a runtime guard is now an explicit 409.
  - `taskiq` and `taskiq-redis` have upper bounds.

**Recommended, not done yet:**
- **Refresh token:** it is kept in `localStorage`. Move it to an `HttpOnly`, `SameSite=Strict` cookie, which needs backend and frontend changes together.
- **Engine restore:** a corrupted Redis snapshot can make the Rust engine panic, which surfaces as a 500. Add an invariant check after deserialising in `engine/py/src/online.rs`.
- **Haptics:** feedback fires on click. Moving it to press-down would make it fire on scroll gestures too, so it stays on click.

## 7. Liquid glass on every surface (December 2026)

**This replaces the rule in sections 2 and 5 that kept glass on floating chrome only.** Panels, sheets, the lobby list, menus, results, story and finals cards, the store and the profile all use the same transparent liquid glass material, defined at the end of `src/app/styles/liquid.css`:
- **Blur:** `backdrop-filter: blur(8px) saturate(1.6)` on big surfaces.
- **Tint:** a translucent dark violet, `--panel-fill-glass` (0.78 opacity), so text keeps at least 4.5:1 over the brightest art. Where text sits on a lighter area, darken the tint, not the text.
- **Specular edge and glow:** a bright 1 px top highlight, a violet bounce at the bottom and a soft inner glow (`--panel-specular`, `--panel-glow`).
- **Depth:** three stacked shadows (`--panel-depth`).

**Performance rule: one blur layer per stacking level.** A big surface blurs. A row or chip inside it (list rows, stat tiles, store items, placements) takes only the tint and shadow. A blurred surface nested in another drops its blur. The dock, a sheet or a dialog sits on top as its own level. Never put `will-change` on glass.

**Fallbacks:**
- No `backdrop-filter`: the tint stays at 0.95 opacity, close to solid.
- `prefers-reduced-transparency`: a solid fill and no blur.
- Forced colours: system colours, no shadow.

**Match result.** The result screen follows the same material and adds a full-screen MVP sequence (README, "Match result"). It animates only transform and opacity, shows nothing animated under reduced motion, and is skipped by a tap.
