# Design review: live site, December 2026

Scope: every reachable screen of https://gcp.donkeybackend.xyz. Each screen was captured with Playwright Chromium on a phone (390×844), a tablet (768×1024), and a desktop (1440×900). Screens covered:

- Home, with the guide open and closed.
- Practice setup.
- The table at 3, 4, and 5 seats.
- Results.
- The campaign hub and a chapter.
- The sample replay.
- Profile.
- The lobby.
- The rules.

Each screen was checked for:

- Visual hierarchy.
- Spacing.
- Contrast (WCAG AA).
- Tap targets (44 px).
- Overflow.
- Consistency of the realm materials.
- Motion.
- Loading and empty states.

Severity: **must** blocks or misleads a player. **should** hurts clarity or feel. **polish** is a small improvement.

| # | Severity | Screen | Finding | Status |
| --- | --- | --- | --- | --- |
| 1 | must | Practice | After leaving a few matches, Start practice failed with "Finish one of your practice matches first". There was no way to leave a match, and the limit is per IP, so phones sharing a carrier IP hit it fast. | Fixed: `DELETE /practice/{id}` on leave and restart, and the server reclaims idle sessions. |
| 2 | must | Practice result | A loss showed a crown with the winner's art, so it read as a win. | Fixed: a donkey result uses its own icon, text, art, and a "donkey" stamp. |
| 3 | must | Room / all modes | A room of you plus bots read "1/1 players ready", like a one-on-one. | Fixed: "You + 3 bots · 4 seats" and "You are ready". |
| 4 | must | Profile | The sound setting said "Sound pack required" and was disabled. | Fixed: a working **Sound & feel** panel. |
| 5 | must | Campaign | The hero panel text touched the panel edges. | Fixed: padding. |
| 6 | should | Table | Bot names did not match their character art. | Fixed: names come from the seat's portrait. |
| 7 | should | Table (phone) | Only about 5.5 of 11–15 cards in the hand were visible. | Fixed: hands of seven or more cards overlap. |
| 8 | should | Table | The "Led suit" chip had low contrast. | Fixed. |
| 9 | should | Home | Tile titles wrapped to three lines on a phone. | Fixed: clamped size. |
| 10 | should | All lazy screens | Bare "Loading…" text. | Fixed: realm-styled skeletons. |
| 11 | should | Lobby (signed out) | Large empty area under the sign-in card on tall screens. | Fixed: a short list of what online play offers. |
| 12 | polish | Table | No information on which suits a seat can no longer follow. | Added: suit chips on seats. |
| 13 | polish | Table | No sign that a seat was about to escape. | Added: a pulse at one or two cards. |
| 14 | polish | Result | Places appeared all at once. | Added: staggered entrance and medals. |

Tablet and desktop table screens could not be captured on the first pass, because the practice limit (finding 1) blocked new matches. They are captured again after the deploy.

## Final test round (after deploy)

**Who tested:** 5 gameplay testers, 3 design testers, and a sweep of 12 screen sizes. Each size played one complete 4-seat practice match. The sizes:

- Phones: 320×568, 360×640, 375×667, 390×844, 412×915, 430×932.
- Phone landscape: 844×390.
- Tablets: 768×1024, 820×1180, 1024×768.
- Desktops: 1366×768, 1920×1080.

**Verified:**
- Every size finished a full match, with no horizontal overflow, no tap targets under 40 px, no clipped text, and no page or console errors.
- Matches at 2 seats on easy and medium had no illegal plays and never stalled.
- The screen-lock tests passed:
  - Reloading during a match brings back the same hand.
  - The table recovers after the page is hidden and after 20 s offline.
  - Four start-and-leave cycles in a row are never refused.
  - Leaving clears the saved table.
- A triple tap on Play card sends one move.
- With 4× CPU throttling:
  - The home screen is usable in 1.4 s.
  - Layout shift is 0 on every screen.
  - Hashed assets are `immutable` and the page is `no-cache`.
- Accessibility:
  - No unlabeled controls and no images without alt text.
  - Focus is visible on every control.
  - No overflow at 200% text zoom.

**Fixed after this round:**
- The donkey stamp no longer covers the result copy.
- On short phones, the caption and Skip button are no longer clipped above the hand.
- The Sound & feel switches render correctly; they had inherited the 44 px input size.
- The bottom navigation backing is opaque.
- The home tile titles fit at 320 px.
- On your turn, the hand scrolls to the first playable card. A 25-card hand showed about 8 cards.
- A boot splash replaces the blank page while the code loads.
- Slow and data-saver connections skip the 3D home backdrop and prefetching. Slow 3G previously took about 35 s to reach the home screen.
- The Play Online tile's accessible name now includes its visible text.
- The signed-out Play online screen explains what signing in unlocks.
- A phone held sideways at the table is asked to turn upright. The table layout is portrait-only.

**Open (polish):**
- On desktop, the table is a centred phone-width column.
- The Table theme panel has an icon, but Sound & feel has none.
- At 320 px, the replay intro text overlaps the artwork.

## Local glass, store and season iteration

| Priority | Finding | Change |
| --- | --- | --- |
| Must | Decorative mana extended the Home scroll region beyond the viewport at 390 px. | Clip the decorative overflow at the Home boundary so mode tiles stay aligned with the viewport. |
| Must | The store sent a buy request on the first tap. | Open a confirmation sheet with the price and balance after purchase. Keep errors in the sheet and refresh the wallet and inventory after a successful purchase. |
| Should | Blur was set on home tiles and small controls, and navigation asked for up to 12 px. | Use tinted solids for scrolling surfaces, 6 px blur for navigation and the purchase sheet, and 8 px for the HUD and table and rules dialogs. Fall back to solid fills with reduced transparency. |
| Should | A flat list mixed coins, owned items, seasonal locks and emotes. | Add a daily selection, slots, character pages, a seat preview, and in-place emotes that use the table reaction component. The server still decides price, availability and ownership. |
| Should | Season milestones and bonus rewards took several steps to find. | Show tiers in groups of ten, open on the next claimable or reachable range, highlight milestone rewards, and expose the season deadline and streak rewards in Rewards. |
| Should | The result called an opponent who lost “Last player.” | Label the last seat “Donkey” and keep forfeited seats distinct. |

### Component handoff

| Material | Where it appears | Text contrast on the lightest fill |
| --- | --- | --- |
| Glass 1 | Store items, tier nodes, list panels, mode caption strips and the hand dock | 12.0:1 primary, 8.4:1 muted |
| Glass 2 | Bottom navigation or desktop rail, and Home’s profile and app controls | 4.6:1 primary |
| Glass 2, sheet tint | Purchase confirmation | 6.8:1 primary, 4.7:1 muted |
| Glass 3 | Table HUD, table dialogs and rules | 6.7:1 primary, 4.6:1 muted |

Ratios use the new text tokens against the combined peak of the surface highlights, composited over white for translucent materials. Art panels have separate scrims. The dock uses full-brightness labels and a sliding highlight for the selected item. Opening Rules gives the second blurred layer to the dialog. Use the 4 px spacing scale and the 44 px control size for new components. Currency and point totals use tabular figures. The dock selection, purchase receipt, card spring, and Strike effect use transform and opacity. Reduced motion shows the same state immediately.

### Design decisions

- **Assumption** The next pack uses *Clover Kingdom Trials* as its working name. Asta and Yami use Crimson. Yuno and Noelle use Tempest. The Store previews use the existing art and portrait renderer.
- The season prototype follows the current economy. Each tier costs 10 more points and awards 5 plus the tier number in coins. Tiers 10, 20, 25, and 30 additionally award a card back, title, emote, and frame. The server determines available streak steps and festival windows. Packed seasons expose one bonus step per week of the pack, three for a 21-day pack and four for a 28-day pack, and accept claims for each when earned.
- The room roster uses a seat’s `character_id` whenever the room response includes it. The lobby schema in the backend checkout currently omits that field. Room portraits require the lobby API to include it, as the live-match API already does.
- The daily selection is a rotating view of available server offers. Character bundles, additional SKU prices, and new festival art need a published catalogue and media pack before they can appear as purchasable offers. The frontend sends each purchase and equip to the existing SKU endpoints.
- **Assumption** New season art, models, cutscenes, emotes, and voice will use the existing content-hashed asset key pattern. Keep WebP art, GLB rigs under 2 MB, WebM clips under 1.5 MB, and OGG voice. Effects and music already use Web Audio.
- Confirm permission to use character names and likenesses before publishing a paid catalogue. The local prototype uses the repository's existing art.
