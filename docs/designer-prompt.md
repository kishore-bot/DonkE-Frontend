# Designer brief: DonkE screen review, glass design system, Season 1, store

Paste everything below the line into the design tool or send it to the designer.

---

You are the lead product designer for **DonkE**, a mobile-first online card game that installs as an app (PWA) and is also played in the browser. Review the current app screen by screen, then deliver a glass design system, the Season 1 design and a new store. Work in the order below and finish each part before starting the next.

## 1. The game you are designing for

- **Tagline:** "Don't be the donkey."
- **Core loop:** 2–5 players at a table. Everyone must follow the suit that was led. A player who can't follow plays any card and makes a **vettu** (strike), the big dramatic moment. The highest card of the led suit then picks up the whole pile. A player who empties their hand **escapes**. The last player still holding cards is the **donkey**.
- **Modes:**
  - Practice against bots (Easy, Medium, Hard).
  - Online quick match and ranked.
  - Private rooms with friends.
  - Story campaign: chapters with cutscenes, 3D models and boss duels.
  - Replays.
- **Social:** friends, squads, voice chat at the table, emotes, block and report.
- **Progression:**
  - Coins: online matches earn up to 100 coins a day.
  - A season track with tier rewards: card back at tier 10, title at 20, emote at 25, frame at 30.
  - A bonus track, medals and the medal shop.
  - Festival items: Vishu, Onam, Christmas, monsoon.
- **Audience:** Indian casual and mid-core mobile players, many in Kerala, playing on mid-range Android phones in short sessions. They know UNO, Ludo King and rummy apps, and many love anime.
- **Mood:** a magic-knight fantasy world of grimoires, four-leaf clovers, mana, anti-magic slashes and squad banners. The heroes are the Black Clover characters already in the game: Asta, Yuno, Noelle, Yami and the event roster (Julius, Mimosa, Vanessa, Finral, Magna, Charmy, Gauche, Grey, Secre, Zora, Langris, Klaus, Nacht, William, Henry, Gordon, Hamon, Sekke, Alecdora, David, Letoile, Shiren). Two table themes exist: **Crimson** and **Tempest**.

## 2. Hard rules (every deliverable must meet these)

1. **Original artwork only.** Draw the characters in your own style. Don't trace or reuse anime screenshots, official key art, logos, fonts or audio. Note in the hand-off that character likeness needs a licence check before any paid store launch.
2. **Mobile first.**
   - Design at 390×844 first, then 768×1024 and 1440×900.
   - Nothing may overflow or clip at 360 px wide.
   - Main actions go in the bottom 40% of the screen (thumb zone).
3. **Accessibility:**
   - Text contrast meets WCAG AA (4.5:1 for body, 3:1 for large text), measured on glass over the **busiest** background behind it.
   - Tap targets are at least 44×44 px.
   - Every animation has a reduced-motion version.
   - Glass has a solid fallback for `prefers-reduced-transparency`.
4. **Performance budget (mid-range Android):**
   - Backdrop blur is at most 8 px, and only on fixed or static surfaces, never on items inside scrolling lists. List items use a tinted solid instead.
   - Animate only `transform` and `opacity`.
   - Shadows are at most 24 px.
   - Never stack more than 2 blurred layers on one screen.
5. **Keep the existing identity:**
   - Background `#120f1c`.
   - The spade logo and the gradient "DonKE" wordmark.
   - The realm panels, which you may restyle.

## 3. Part A: screen-by-screen review

Review each screen below in this order. For each one, give:
- a screenshot or frame of the current state
- what the screen is for, in one line
- the issues, each with a severity: **Must** (broken, unreadable or blocking), **Should** (clear UX or visual gain) or **Polish**
- the redesigned frame in the glass system (Part B)
- the interaction notes: states, motion, haptic and sound moments

The screens:
1. Splash / boot screen and the install prompt (Install app, Full screen)
2. Sign-in (Google)
3. Home: hero stage with the 3D character, mode tiles (Online, Bots, Power, Replay, Rules), header and coins
4. First-time guide tour (spotlight steps)
5. Practice setup: seats 2–5, difficulty, hand sort
6. **Game table**, the most important screen, covered in five states: deal, my turn (swipe to play), opponent's turn, vettu/strike and pickup, escape. Show it with 2, 3, 4 and 5 seats.
7. Result screen: placement from first escaped down to the donkey. The donkey reveal is the game's identity moment.
8. Online lobby: quick match, ranked, private room code, play setup form
9. Room / ready check: seats, bots shown clearly as bots, ready count, countdown
10. Live table extras: emotes, table chat, voice chat panel with the mic level meter, Tap to hear, Mic paused
11. Online result and rematch
12. Campaign hub, chapter list, story dialogue scene, boss duel, chapter result, awakening/transformation
13. Replay viewer
14. Profile, player tab, friends, squads and squad finale
15. Progress: season track, bonus track, medals, medal shop, gift inbox, season summary
16. Store (redesign it in Part D)
17. Season panel: roster, emote loadout, event showcase
18. Settings: sound, music, haptics, voice lines
19. Rules modal, plus the error, empty, loading and offline states for every screen above

End Part A with one ranked list of all Must and Should issues across the app.

## 4. Part B: glass design system

Deliver tokens and components, not just mock-ups.

- **Tokens:**
  - Glass surfaces in 3 levels:
    - `glass-1`: a tinted solid, for lists
    - `glass-2`: 6 px blur, for panels and sheets
    - `glass-3`: 8 px blur, for the HUD and modals
  - For each level, give the tint (rgba over `#120f1c`), the border (1 px with an inner highlight gradient), the noise or grain texture, the shadow and the reduced-transparency fallback.
  - Colour: brand, mana accents for the Crimson and Tempest themes, plus success, warning and danger.
  - Typography scale for the display, title, body and numeral styles. Card counts and coins must read at a glance.
  - Spacing on a 4 px base, radii and elevation.
  - Motion: durations, easings, a spring for cards, and a hit-stop of about 80 ms for the vettu.
- **Components:**
  - app header, bottom navigation, mode tile, primary, secondary and icon buttons, chip, tab, sheet, dialog, toast
  - progress bar, season tier node, store item card, character card, emote tile, currency badge, ready seat
  - player seat (turn ring clock, card count, "about to escape" pulse), voice controls
- **Hand-off:** CSS custom properties named `--glass-*`, `--color-*`, `--space-*` and `--motion-*`, with notes for building them in plain CSS. The app is React with plain CSS files and doesn't use Tailwind.

## 5. Part C: Season 1 design

Design the first full season around one theme, for example **"Season 1: The Clover Kingdom Trials"**. If you propose a different theme, give the reason.

- **Season key art:** a home-screen hero, the table background for each theme, and a loading or splash variant.
- **Season track with 30 tiers:**
  - The reward fixed at each tier: card back at 10, title at 20, emote at 25, frame at 30.
  - What fills the other tiers: coins, small emotes, stickers.
  - Free and premium lanes, if you recommend them.
- **Bonus track (4 steps):** emote, card back, title, frame.
- **Season character roster:** which 4–6 characters lead the season, each with a stage theme (Crimson or Tempest), a portrait, a full-body pose for the home stage and a table seat badge.
- **Season emotes:** 3 per lead character, built on the motions that already exist (`resolve`, `salute`, `flourish`), plus one vettu reaction and one donkey taunt per character.
- **Season flow screens:**
  - the season start splash
  - the tier-up celebration
  - the season end summary and gift inbox
  - the countdown to season end
- A **festival overlay** for Vishu, Onam and Christmas that reskins the season without replacing it.

## 6. Part D: store redesign (characters, emotes, cosmetics)

The store today is a plain list. The item types (slots) are `emote`, `card_back`, `card_skin`, `frame` and `title`. Prices are in coins, and festival items show only inside their date window.

Design:
- **Store home:**
  - a featured banner for the season character bundle
  - a daily rotation of 4 items
  - tabs: Characters, Emotes, Card backs, Card skins, Frames, Titles
- **Character pages:** each character's portrait, their emotes, matching card back, frame and title, a "Bundle" price, and an equip preview on a live table seat.
- **Emote preview:** play the emote animation in place, as the opponents would see it.
- **Item states:** owned, equipped, buyable, not enough coins (show how many more), festival-locked ("Returns for Onam"), and season reward ("Unlock at tier 25").
- **Purchase confirmation sheet** and the celebration after buying.
- **Starter catalogue:** for Asta, Yuno, Noelle and Yami, list every item with its slot, name, suggested coin price and rarity (common, rare, epic, legendary). Base prices on today's: card backs 60–120, frames 90–110. Give each SKU as a short slug, for example `asta_vettu_emote`.

## 7. Part E: asset list and where each file is stored

Deliver a manifest table with one row per asset and these columns: `asset_id`, type (image, webp, glb, webm, ogg, lottie or svg), the screen it's used on, its pixel size and size budget, and **where it is stored**:

- **In the app bundle (`public/`):** only what the first screen needs and what never changes: logo, icons, splash, the home background, UI glyphs, and the base card faces. Keep this small. The whole first load should be under about 1.5 MB of images.
- **In the cloud bucket (season media on Google Cloud Storage, served through the backend):**
  - everything seasonal or purchasable: character portraits and full-body art, 3D models (glb), emote animations, card backs, frames, season key art, story cutscene videos and voice lines
  - keys follow the existing pattern `seasons/{pack_key}/{character_id}/{asset_id}-{sha256}.{ext}`
  - files are immutable and content-hashed, so a changed file gets a new name
- **Generated at runtime:** sound effects and music (WebAudio). Don't export audio files for these.

For each asset also give:
- the format: WebP for art (AVIF optional), GLB under 2 MB per character, WebM under 1.5 MB per cutscene clip, OGG for voice
- a low-resolution placeholder colour or blur-hash for loading
- the frame count and length for animations

## 8. What to deliver

1. **Part A:** the review document with before and after frames for every screen, and the ranked issue list.
2. **Part B:** the design system as tokens (CSS variables) plus the component sheet.
3. **Part C:** the Season 1 deck: theme, key art, the 30-tier track, roster and emotes.
4. **Part D:** the store flows, plus the starter catalogue as a table: sku, slot, label, price, rarity, character, season or festival.
5. **Part E:** the asset manifest: local or bucket, sizes and formats.
6. The open questions and licensing notes for the team.

Mark anything you assume as **Assumption:** so the team can confirm it.
