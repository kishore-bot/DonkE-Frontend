# DonKE game and artwork brief

This brief uses the matchup and Home mockups supplied by the owner as the visual direction. The Home screen sells the world through full-height character art and illustrated choices. The match screen brings the player to a gold-edged arena with an unobstructed hand, readable opponent seats, and one unmistakable main action. The app name is **DonKE**. The arena name is **DonKE Match**. **Black Clover** and **Anti-Magic Awakening** identify the theme on Home.

The screen and asset specifications describe the art to produce. The section on current story mode describes the running game's behavior. The research contains spoilers through the manga's final battle.

## Phone canvas and visual hierarchy

- Use a portrait phone canvas. Design the primary mockup at **390 × 844**, then validate at **360 × 800** and **430 × 932**. The current shell fills phone height and limits width to 9:16 of viewport height. On wider displays the centered phone canvas has pure black side bars. Keep every decorative layer inside it.
- Coordinates below are measured from the top-left of the 390 × 844 artboard and are working anchors. Phone cutouts and system gesture insets move the controls inward. Use the device's real safe area and leave status-bar text out of the export.
- Think in depth layers. Distant castle and sky provide the setting. Characters and magical trails frame the scene. The arena and cards occupy the play plane. Dark lens-like plates with luminous bevels bring controls forward. Keep blur and bloom light immediately behind small labels.
- Use warm gold for the primary action, emerald for an active turn or completed action, violet for archive and magic, and crimson for a Strike or error. Pair colors with plain state labels and recognizable silhouettes. Keep cream card faces, red hearts and diamonds, and dark spades and clubs.
- Use a decorative serif for short titles and an easily read sans-serif for button labels, card counts, timer, and messages. Aim for a 44 × 44 CSS-pixel minimum touch area even when icon art is 22–30 pixels. Keep text and focus rings crisp at minimum brightness and at 360 pixels wide. Reserve flash, sound and haptics for confirmed moments, and honor motion and feedback preferences.

## Home composition

This preserves the two large tiles, three small tiles, campaign banner, and five-part bottom navigation from the supplied Home image. Keep the reference's strong red and green character silhouettes, black-sky texture, and gold edge highlights.

| Region | Approximate anchors | Artwork and functional placement |
| --- | --- | --- |
| Header | x 16–374, y 30–75 | Gold spade and DonKE wordmark at left. Character portrait in the profile pill at right. Reserve a slot for a bell if connected to a notification feature. |
| Hero illustration | full width, y 0–360 | Asta's face in the upper center-right, anti-magic sword on a rising diagonal, Yuno with green grimoire light at right, and distant castle toward the left. Lower the contrast in the lower-left copy zone. Keep the hand and cape on the right out of button text. |
| Story lead | x 22–218, y 170–326 | Story mode pill, Black Clover title, Anti-Magic Awakening subtitle, and one short invitation. The pill opens The Grimoire Trials. Leave enough dark space for a two-line headline and short description. |
| Featured actions | x 16–374, y 334–472 | Two equal tiles separated by 8–10 px. Left **Play vs Bots**, Asta in red with an amber frame. Right **Watch a Sample Match**, Yuno in purple and green with a violet frame. Use a lower glass label plate and a chevron inside the one tappable tile. |
| Utility actions | x 16–374, y 482–593 | Three nearly equal tiles. **How to Play** uses an open grimoire. **Power System** uses the Black Bulls insignia. **Play Online** uses a gold clover and crossed blades against teal. Allow two lines where needed. |
| Campaign banner | x 16–374, y 604–732 | **Black Bulls Challenge**, one short description at left, cape, grimoire and crystals at right. Give the cape and grimoire separate silhouettes. Apply a season badge only when a season is available. |
| Navigation | x 12–378, y 740–818 | Gold-framed dark pill with **Play**, **Coach**, **Progress**, **Friends**, **Profile**. Put the motif over each label. The active tab has an amber lens and a crisp focus indicator. Use the phone safe area below the bar. |

On shorter phones allow the body to scroll behind the safe navigation edge. Keep all five navigation targets visible and keep the art focal points anchored as tiles crop. Keep the top artwork and tile illustrations separate so the body can reflow.

## Match composition

The reference's table depth and character positions are the priority. Two opponents visibly frame the arena. The local player and fanned cards occupy the foreground. The depicted cards, statuses, currency totals and timers in the reference are examples for the mockup.

| Region | Approximate anchors | Artwork and functional placement |
| --- | --- | --- |
| Match plate and utilities | x 15–375, y 27–82 | DonKE Match in ornamental gold with room for the mode below. Place leave and rules behind readable controls. Give live clock or hand-prep deadline the high-contrast slot on the right. Currency is optional Home or Progress chrome. |
| Round and turn | x 16–374, y 89–139 | Seat count and emerald **Your turn** or named rival's turn. Put the deadline next to the strongest current status. Show **Arrange your hand** in the same area during live prep. Pair low time with a visible urgent state. |
| Opponents | x 0–390, y 144–360 | Yuno-like wind silhouette left and Noelle-like water silhouette right, active portraits with copy room over dark glass. Keep names, counts and connection/placement marks live. For three or four opponents, add compact seats across the far rail without covering the center. In a duel enlarge a single opponent and keep the other half atmospheric. |
| Trick table | x 18–372, y 340–555 | Emerald felt ellipse with restrained gold engraving and crest. Place the playable-card projection over a quiet patch around x 190, y 429. Give the Strike banner an elevated, brief event layer that clears the cards and captions. |
| Local player and cue | x 12–378, y 525–649 | Asta's figure emerges from the lower-left edge. Position the local badge low-left and keep the card fan unobscured. Use a single readable caption lane for what just happened and a short live prompt for what the player can do. |
| Hand | x 16–374, y 631–748 | Ivory card fan effect with all rank and suit corners visible. At larger hand sizes reserve a clear horizontally scrollable rail. Legal cards, selected cards, pending play and waiting have distinct styling. Keep gestures for sorting and selecting distinct. |
| Action dock | x 12–378, y 754–816 | Put **Play card** in the gold center-right anchor near the thumb. Narrow tools go to either side. Live has **Emote** and **Chat** and a path to **Rules**. Practice, prologue and story have **Hint** where applicable. A character badge can open a future cast detail sheet. Allow utility controls to wrap or move into a labeled menu on narrower devices. |

Use the live game state to draw the trick, hand, card counts and each seat's state. Show **Strike** as a moment when a player receives the pile. Use **Escaped** when a player has emptied their hand and **Forfeited** when the match reports a forfeit. The match rules require a legal play on a player's turn. Use the reference's secondary-action slot for a control the mode actually offers, such as **Rules** or **Hint**.

## Icon and button artwork

Draw a bronze or ivory base glyph that still reads at small size, with a separate color or glow layer. The anime motif provides recognition for fans. The conventional symbol and visible text help everyone else recognize the action. The show references below are motif research for DonKE's buttons. [Official character profiles](https://bclover.jp/character/) · [Official world guide](https://bclover.jp/world/)

| Label | Motif and silhouette | Placement and states |
| --- | --- | --- |
| Play vs Bots | Gold spade with a subtle dark anti-magic sword edge. | Left Home feature. Amber ready and pressed states. |
| Watch a Sample Match | Yuno-style wind curl around a standard play triangle. | Right Home feature. Reuse the triangle for replay playback and a legible pause symbol for pause. |
| How to Play / Rules / Coach | Open grimoire with recognizable two-page silhouette. One shared family with simplified table icon. | Home utility, table and navigation. Use a flat ivory stroke for the small table version. |
| Power System / Progress | Black Bulls insignia with a short gold bevel. Progress gets a simple enclosing medallion. | Home utility and bottom nav. Keep the crest silhouette and text readable without the glow. |
| Play Online | Crossed Magic Knight blades behind a clover. | Right Home utility. Cool teal surround with restrained gold edges. |
| Story mode / Season chapters | Closed five-leaf grimoire and a bookmark. | Home hero and campaign hub. Distinguish chapter locks with a lock silhouette and reason in text. |
| Play tab / Play card | Gold clover and a simplified card behind it for the actual play button. | Bottom nav and main table action. Selected, pending and unavailable buttons must look different at a glance. |
| Emote | Rounded expression badge with a small Charmy-inspired decorative accent. | Left table tools. A smile silhouette at 24 px and a larger reaction variant in the picker. |
| Chat | Two speech bubbles with a restrained Finral-inspired spatial ring. | Left table tools. An unread dot belongs to the live UI. |
| Character | Robe collar and neck silhouette with room for portraits. | Local player badge or optional details affordance. |
| Hint | Secre-inspired bird silhouette over a lamp or opened page. | Right table dock when the mode has hints. Keep a conventional lamp/page silhouette at small size. |
| Friends / Private room | Paired clovers for Friends, Finral-style portal ring with keyhole for room access. | Bottom nav, lobby and friend invites. Keep join and invite actions labeled. |
| Profile | Personal grimoire seal or face medallion. | Bottom nav and top account pill. Support guest and signed-in portraits. |
| Ready / Locked | Magic Knight clover stamp and a restrained chain or padlock. | Ready check and chapter cards. Draw ready, waiting and locked as distinct badges. |
| Sort / Move | Fanned spell pages with ascending/descending ticks, separate left and right arrows. | Hand prep and live custom ordering. |
| Settings / Leave | Gear on a seal, and exit arrow through a portal. | Match header or menu. Give leave its own neutral or warning treatment. |
| Strike / Escaped / Reconnect | Red Asta-style slash, emerald open gate, and a broken then rejoined spatial ring. | Live event layer and seat/status plates. Include crisp still variants for reduced motion. |

For every shared plate supply normal, selected/active, disabled and warning treatments, plus a press-state reference. Give buttons a short compression and rim-light shift, card selection a small lift, and friend/chapter sheets a quick spring from the edge. A confirmed play can produce a quiet haptic when available. Use a stable outline for keyboard focus, and keep the same control label when an icon or themed frame changes. Keep interaction feedback quick enough to follow successive game events.

## Screens and artwork requirements

The screen descriptions reflect the existing app routes and flows unless marked as a design refinement. Use shared button, sheet, crest and card assets across them.

| Screen or state | What the player does | Art and layout to produce |
| --- | --- | --- |
| Home | Choose practice, sample match, rules, story or online; move between the five tabs. | Full two-row Home layout described above, banner, bottom nav and guest profile pill. |
| Practice setup | Pick seats and bot difficulty, then deal. | Guild mission board, seat tokens and three labeled difficulty states. Carry the selected count into the entry tile's subtitle. |
| Rules sheet | Learn the opening ace, follow suit, Strike and escape. | Open-grimoire sheet frame and static example-card illustrations. Close with **Got it**. |
| Practice table and result | Select a legal card, play, optionally request Hint or open Events, then view results. | Reusable arena, hand, turn/event layers and results plates. Draw progress states for dealing, choice, sending/retry and completion. |
| Online sign-in and lobby | Sign in with Google, choose Classic, Ranked or Private, and create or join rooms where available. | Quiet portal/dark plate, layout for a readable room code, party list, sign-in loading and error. Keep the provider-rendered sign-in treatment. |
| Matchmaking, ready check, and hand prep | Search or cancel, accept the match, see the lock and start countdown, then sort and review a dealt hand. | Magic Knight recruiting gate, empty and filled seat stamps, large timer with long and low-time states, fanned page sort controls and a visible locked state. |
| Live table, social and results | Play, reconnect if needed, read captions and use chat or emotes. See the final placement and return to lobby. | Arena variants for two to five seats, glass feed/picker sheets, connection and forfeiture marks, private hand and signed-in result cards. |
| Story hub and prologue | Open **The Grimoire Trials**, inspect grimoires, launch the guest duel or jump to season chapters. | Moon gate hero, two relic previews, soft dark foreground for the two buttons, Gatekeeper portrait and idle/active grimoire renders. |
| Season roster, chapters, and resume | Choose a character, preview look and optional route, open available chapters, or resume an attempt. | Character bust and avatar exports, roster card, open/scheduled/prerequisite/cleared chapter states, objective counter and **Resume story duel** plate. |
| Story result and awakening | Inspect the outcome, objective, reward or standout play; rematch or share a challenge; claim an eligible awakening. | Escaped and retry headers, completed/failed objective stamps, coin and season-point badges, default/awakened character layers, claim frame. |
| Sample replay and Coach | Step through public match events or use available coaching insights. | Smaller arena with scrubber, play/pause/step icons, turn timeline, caption panel and card diagram thumbnails. |
| Progress | Inspect wallet, achievements, season progress, available rewards and store. | Guild ledger, coin and badge icons, reward rows and empty/loading states. Keep counts, claim and affordability as text. |
| Friends | View and manage friends, invites and parties where available. | Squad crest, list states and compact avatar assets. Use neutral confirmation treatment for account/social actions. |
| Profile and collection | Inspect the guest or signed-in account, copy player ID, choose appearance and open saved seasonal collection when available. | Passport or grimoire sheet, avatar ring, transformation stamps, archived chapter tiles and labeled fallback avatar. |
| Shared story challenge | Open a duel invite, see the relevant chapter or outcome, and continue with the available action. | Sealed parchment link preview, challenge card and unavailable/expired version. |
| Common status screens | Recover from network failure, blocked sign-in, expired sessions or unavailable season. | A shared subdued background, readable status and one clear **Retry**, **Sign in** or **Back** action. Reserve space for translated text and native keyboard. |

### Rules and live timing the art should communicate

The first move is the **Ace of Spades**. A player follows the led suit when they have a card in that suit. With no card of the led suit, playing another suit causes a **Strike**. The highest led-suit card already played receives the pile, including the Strike card, and leads the next trick if still eligible. When everyone in the trick follows suit, the trick is discarded and the highest led-suit play gains the lead if eligible. A card that returns to a hand in a Strike can legally be played again, so the pile-to-hand animation and caption should make that visible. Players escape by emptying their hand. With a normal finish, the last player holding cards loses. [In-game rules](../src/app/components/RulesModal.tsx)

Live defaults currently use **20 seconds** for the matchmade acceptance check, then a separate **20-second** start countdown. **Unready** locks **12 seconds into that countdown**, leaving about eight seconds until the start. Live separately gives **20 seconds** to arrange the dealt hand and normally gives a human **45 seconds** for a turn. Show remaining time from the server. The hand supports **Ascending**, **Descending** and **Custom**, with left/right reordering in custom. In live play, captions communicate card moves and Strike even when audio is muted or waiting for browser playback permission. [Frontend behavior](LLD.md)

## How story mode works today

### Prologue

1. From Home, select **Story mode**, the **Black Bulls Challenge** banner or **Power System** to reach **The Grimoire Trials**.
2. Select **Play prologue**. It opens **The Moon Gate**, a two-seat practice duel against **The Gatekeeper**. The prologue can be played as a guest and outside a season. It still uses the practice service to deal cards and resolve moves.
3. Use the normal DonKE rules to escape, then select **View result**. The prologue can be replayed and opens no seasonal unlock or coin reward. The Ember and Storm 3D grimoire previews on the hub can be explored independently of match progress.

### Seasonal campaign

1. **Season chapters** takes you to the published season panel. When a compatible season is active, the panel shows its roster and encounters. The opening chapter can support a guest run. Sign in before starting to get the account-bound progress and first-clear rewards.
2. Choose an available character or preview their abilities. Some versions offer routes, adaptive rival options, emote setup and a displayed objective. Start or resume the seeded duel. The fixed setup establishes the challenge. You still choose every legal card. Retry the encounter if you miss the clear.
3. Escape and complete any objective shown for that duel. A signed-in first clear gives that chapter's coins and season points once. The next act requires its previous clear and its scheduled date. When present, the results offer replay moments, coaching and rematch sharing. A signed-in active or unsettled attempt can be restored while it is still valid.
4. The separate **Awakening** reward needs a chosen season character, the opening duel clear, and **300 season points**. Eligible players can claim the chosen character's form during the season or within the three-day claim window after it ends.

| Published Grimoire Awakening chapter | Rival | Opens | First-clear reward |
| --- | --- | --- | --- |
| Arena Trial | The Arena Keeper | Season start | 20 coins, 40 season points |
| Grimoire Rivalry | The Rune Tactician | Seven days after start, after Arena Trial clear | 20 coins, 35 season points |
| Awakening Trial | The Hollow Warden | Fourteen days after start, after Grimoire Rivalry clear | 30 coins, 55 season points |

The existing campaign is a sequence of card duels, preparation and progress. The anime arc chapter plan below is an artwork and narrative roadmap. [Campaign screen](../src/app/screens/CampaignScreen.tsx) · [Story chapters UI](../src/features/story/components/StoryChapters.tsx) · [Story integration](LLD.md)

## Black Clover research and campaign art roadmap

Research checked **28 November 2026** using the official Japanese TV episode guides, Shueisha's volume summaries and VIZ's chapter index. The original TV run covers **episodes 1–170**. The anime's official **2nd Season** premiered **3 October 2026** and continues into the Spade Kingdom raid. The official episode guide covers Yuno's showdown with Zenon in cumulative episode 179. Save late manga identities, forms and villains for the relevant campaign chapters. [Original TV episode guide](https://bclover.jp/season1/story/) · [Official second-season broadcast](https://bclover.jp/onair/) · [Episode 179](https://bclover.jp/story/detail.php?id=1001577) · [VIZ chapter index](https://www.viz.com/shonenjump/chapters/black-clover)

### World and leads

In a world where magic determines status, orphans **Asta** and **Yuno** grow up together in Hage and aim to become the Wizard King. Asta has no innate magic and gains an Anti-Magic grimoire and swords. Yuno starts with exceptional wind magic and a rare four-leaf grimoire. They enter rival Magic Knight squads. **Noelle Silva**, a Black Bull like Asta, brings immense water magic and grows into controlling it. **Yami Sukehiro** leads the Black Bulls with Dark Magic, a sword and loyalty to his misfit squad. Grimoires, rival squads and the four kingdoms anchor the visual identity. [Asta](https://bclover.jp/character/asta.php) · [Yuno](https://bclover.jp/character/yuno.php) · [Noelle](https://bclover.jp/character/noelle.php) · [Yami](https://bclover.jp/character/yami.php) · [World guide](https://bclover.jp/world/)

Use black-red anti-magic streaks for Asta, elegant green wind arcs for early Yuno, silver-blue water spirals for Noelle, and black-violet blade edges for Yami. Keep early portraits spoiler-safe. Later campaign art can progress to Noelle's Valkyrie Dress, Yuno's Star Magic, and Asta's union with Liebe only when those forms enter the story. For the Black Bulls' bench, give Finral readable spatial rings, Vanessa a thread motif, Magna sparks, Luck lightning, and Charmy food or cotton imagery. [Original cast guide](https://bclover.jp/season1/character/) · [Current cast guide](https://bclover.jp/character/)

### Original TV arc map

The episode ranges follow the anime site's own recap grouping. The last column gives possible chapter artwork and a card-game goal, which can use the existing seeded-duel pattern. [Official arc recap](https://bclover.jp/special/roadto2nd/) · [TV Tokyo episode summaries](https://www.tv-tokyo.co.jp/anime/bclover/episodes/)

| Original TV episodes | What happens in Black Clover | Proposed DonKE scene and objective |
| --- | --- | --- |
| **1–10** Magic Knight induction | Asta and Yuno receive their grimoires, take the entrance exam and join the Black Bulls and Golden Dawn. Noelle enters the Black Bulls with great power she struggles to control. | Hage at dawn, grimoire tower, entrance banners. Teach the opening ace and show legal cards. |
| **11–19** Dungeon | The squads explore a dungeon and clash with Diamond Kingdom mages, including Mars. Asta discovers another sword and Yuno encounters the wind spirit Sylph. | Floating stone chamber and moss-lit card table. Teach leading and tracking the suit. |
| **20–27** Attack on the royal capital | The Eye of the Midnight Sun strikes the capital and the Magic Knights defend it. Fuegoleon's injury raises the stakes beyond the tournament-like early tests. | Moonlit royal steps and red warning flares. Teach reading the current trick and risky high cards. |
| **28–37** Eye of the Midnight Sun encounter | A kidnapping investigation leads Asta and his allies to the Eye. Yami confronts the enemy and shows the strength behind the Black Bulls. | Cave hideout, light against ink-black edges. Teach identifying a void suit and delivering a legal Strike. |
| **38–50** Underwater Temple | The Black Bulls enter the Sea Temple. Vetto interrupts the temple contest and the squad has to win through coordination. Asta pays for the fight with injuries to his arms. | Coral, blue columns, and a dark submerged table. Play a longer seeded duel with a required Strike. |
| **51–65** Witches' Forest | The search for a cure leads to the Witch Queen. Attacks on the forest force the group to work together. Asta takes on a Black Asta form and Vanessa's Red Thread of Fate protects her friends. | Crimson canopy, thread and candlelight. Show pile recovery and rebuilding after a Strike. |
| **66–84** Royal Knights selection | A team tournament recruits knights for the assault on the Eye. Asta fights alongside Mimosa and Zora. Yuno's squad and Langris's actions underscore the rivalry and internal tensions. | Sunlit coliseum and tournament crest. Run a seeded duel with visible suit and escape goals. |
| **85–94** Assault on the Eye | Royal Knights advance on the enemy base while attacks hit the Black Bulls' hideout. Julius confronts the enemy leader and the reincarnation spell changes the conflict. | Split royal tower and Black Bulls hideout. Use alert frames and a rival encounter. |
| **95–112** Elf reincarnation | Elf souls awaken in Magic Knights, turning familiar faces into opponents. Asta, Yuno and their allies confront the assault on the kingdom while the truth behind the massacre begins to surface. | Mirror portraits, white-gold overlays and a route split. Teach watching changing lead and seats. |
| **113–127** Shadow Palace | The knights and Elves face the word-magic devil Zagred, who manipulated the old tragedy. The reincarnation crisis ends, and Asta faces the kingdom's scrutiny for his devil power. | Inverted palace, black-gold seals and a long duel with one visible goal. Save the reveal for this chapter. |
| **128–157** Heart Kingdom training | The allies investigate devils and forge ties with the Heart Kingdom. The original TV run expands on training and the aftermath of the Elf conflict before the next invasion. | Forest springs, elemental runes and calm chapter-select art. Teach advanced suit planning in training encounters. |
| **158–170** Heart alliance and Dark Triad | The Dark Triad attacks. The villains take Yami and William to use in the underworld gate ritual. Nacht guides Asta into a devil-binding trial, and Asta makes an equal partnership with Liebe to prepare for the rescue. | Red Spade banners, black gate, and two-character grimoire art. End a story season on the rescue setup. |

### Second TV season, final manga arc and film

- **Spade Kingdom raid.** The Magic Knights launch the rescue of Yami and William as the Qliphoth ritual opens the path to the underworld. Noelle and allies confront Vanica and Megicula. Yuno faces Zenon, learns more about his Spade heritage, and gains Star Magic. Asta's developing Devil Union with Liebe helps the Black Bulls recover Yami and face Lucifero. Use snow-dark Spade halls, star points, water armor and heavy black gravity rings across the rescue arc. [Official second-season story guide](https://www.bclover.jp/story/index.php) · [Yuno episode](https://bclover.jp/story/detail.php?id=1001577) · [VIZ volume 31](https://www.viz.com/manga-books/manga/black-clover-volume-31-0/product/7278) · [Shueisha volumes 31–33](https://www.shonenjump.com/j/rensai/_list/bclover/)
- **Manga finale spoilers.** Lucius Zogratis emerges from within Julius and seeks to remake humanity with his Paladins. After Lucius wounds Asta, Asta trains in the Land of the Sun and learns Zetten. On Judgment Day, the Magic Knights resist the Paladins, the Black Bulls work to bring Asta home, and Yuno takes on Lucius. Mimosa and the other allies help Asta return to fight beside Yuno. The original manga chapter index runs through **chapter 392** and Shueisha's **volume 38** covers the resolution of the final battle. Shueisha's official guidebook adds a Tabata short about Asta's coronation as the **29th Wizard King**. Use Land of the Sun brush-and-ink scenes, then pale Paladin silhouettes and split wind/anti-magic effects for a late chapter bundle. Reserve coronation art for the epilogue. [VIZ volume 34](https://www.viz.com/manga-books/manga/black-clover-volume-34/product/7764) · [Shueisha volumes 34–38](https://www.shonenjump.com/j/rensai/_list/bclover/) · [VIZ chapter 392](https://www.viz.com/shonenjump/black-clover-chapter-392/chapter/49907) · [Shueisha official guidebook](https://www.shueisha.co.jp/books/items/contents.html?jdcn=08X10000000073529800)
- **Sword of the Wizard King.** The 2023 film tells a separate story under original creator Yūki Tabata's supervision. Conrad Leto and other former Wizard Kings emerge around the Imperial Sword conflict. Treat the film as a distinct art/event option, with its own imperial sword, crown and coliseum motif. [Netflix Tudum film guide](https://www.netflix.com/tudum/articles/black-clover-sword-of-the-wizard-king-release-date-news)
- **Squishy! Black Clover.** The official eight-episode chibi comedy is a source for small reactions and emote silhouettes. The main arc portraits follow the TV series' dramatic proportions. [Anime announcement](https://bclover.jp/season1/news/detail.php?id=1074229) · [Official home-video listing](https://bclover.jp/season1/discography/detail.php?id=1017872)

### How a future anime chapter would play

| Beat | What the player sees and does | What art to hand over |
| --- | --- | --- |
| Choose | Select an unlocked scene on a chapter map and see the rival, one goal and the reward. | Chapter thumbnail, rival avatar, small unlock/clear masks. |
| Arrival | See a short original scene setting up the duel, with skip/replay available in the design. | Wide portrait background, two separate busts, one focal prop and an empty dialogue plate. |
| Duel | Play the same DonKE card rules. Show a goal such as **Escape and make one Strike** with a count next to the table. | Arena layer with clear card area, opponent/hero layers, objective glyph and Strike overlay. |
| Resolve | See escape or try again, optional clear and reward, and a replayable lesson or standout move. | Result plate, success and retry colorways, reward token and chapter-complete stamp. |
| Continue | Open chapter map, review the duel or start the next available chapter. Unlock a preview or a form only where the game grants it. | Map seal, unlocked artwork or transform layers. |

One complete first chapter worth mocking up is **Hage to the Grimoire Tower**. The opening scene introduces Asta and Yuno's shared ambition. The duel teaches following suit with visible legal cards. The result shows whether the player escaped and offers an optional lesson recap. The next chapter card previews Dungeon Exploration. This chapter is a proposed adaptation. It can be art-directed now using the same screen template as the live Grimoire Trials.

## Art handoff

Start with these packs in order. Provide editable files with named layers and flattened preview compositions so the artist and developer can verify placement from the same source.

| Pack | Source layers and suggested export files | Size and crop |
| --- | --- | --- |
| Home and match mockups | `home-layout` and `match-layout` layered sources plus review PNGs. Save an annotated copy with safe zones and named controls. | 390 × 844 layout reference at 1×, review at 3× or larger. Include alternate short and tall phone previews. |
| Home illustration | `home-sky.webp`, `home-castle.webp`, `home-asta.webp`, `home-yuno.webp`, `home-foreground.webp`. Supply a clean composite as well. | Canvas roughly 1080 × 2340. Separate cutouts with transparent edges and generous overscan where limbs or light trails leave the canvas. |
| Home tiles and banner | `tile-bots.webp`, `tile-replay.webp`, `tile-rules.webp`, `tile-power.webp`, `tile-online.webp`, `banner-black-bulls.webp`. | Large tiles 720 × 480, small tiles 480 × 420, banner 1080 × 360. Keep focal point in upper half of tiles and right half of banner. Deliver trim and art as separate layers. |
| Match arena | `arena-bg.webp`, `arena-table.webp`, `arena-rim.webp`, `arena-table-mask.png`, `strike-overlay.webp`. | Background at 1080 × 2340 with an art-only version. Align tabletop layers to that same coordinate system. Supply full-size with alpha and an export with its crop origin. |
| Match character cutouts | `asta-table.webp`, `yuno-table.webp`, `noelle-table.webp`, `gatekeeper-table.webp`, and matching `*-avatar.webp` exports. | Approximately 700–1000 px cutouts on longest edge and 256 × 256 avatars. Keep hair, silhouette and cape edges clean. Separate face/bust, weapon or grimoire, and magic glow when possible. |
| Shared chrome | `plate-gold.png`, `plate-glass.png`, `plate-danger.png`, `nav-frame.png`, `seat-frame.png`, `modal-frame.png`. | Transparent editable layers plus corner/slice guides for stretch. Include a clean glass center for names and changing text. |
| Icons and cards | One file per icon such as `icon-play-card.png`, `icon-chat.png` and `icon-hint.png`. Add `card-back.webp`, blank ivory `card-face.webp` and separate face-card illustrations or suit ornaments. | 192 × 192 or 256 × 256 transparent icon masters with a consistent safe area. Card masters at roughly 360 × 504 with top-left rank/suit clearance. |
| Story and powers | `story-moon-gate.webp`, `story-arena-trial.webp`, `story-grimoire-rivalry.webp`, `story-awakening-trial.webp` and separate grimoire props, gate, effects and awakening art. | Full portrait backgrounds and a 720 × 480 crop per chapter. For future custom 3D relics, supply `.glb` with a centered pivot, texture maps, and separately named idle/open clips when animated. |

Export sRGB WebP or AVIF for backgrounds and alpha WebP or PNG for cutouts, icons and frames. Include transparent shadows or masks as separate layers. Keep dynamic text, clock digits, badges, balances, card values, room codes and selection rings out of production raster layers. Put them in the mockups as live-overlay reference placements. Include a text file or layer notes identifying intended crop anchor and overlay safe zones for each image.

### Review the first delivery

- Open the Home and match mockups at **360 × 800**, **390 × 844** and **430 × 932**, then in a centered desktop phone frame. Read titles, utility labels, enemy counts and the timer without zoom.
- Try short and long player names, two and five total seats, a nearly empty and a full hand, a recurring **Strike**, and an opponent who has **Escaped**. The title uses **DonKE Match** and the visual states stay distinct when darkened.
- Walk **Home → Story mode → Play prologue → result** and **Home → Play Online → ready → hand prep → table** with visible controls. Every illustration should leave room for its real interaction and each result should fit its player state.
- Review Home hero, match environment, characters and shared buttons as individual exports. Verify that the UI can render all essential controls and card information even with the effect layers hidden.

## Event roster portrait sources

Built-in ImageGen produced two original portrait sheets. Each cell was exported to a 256-pixel WebP in `public/art/event-roster/`. The event styles use the existing Asta, Yuno, Yami, Noelle and Luck illustrations alongside the new portraits.

A single professional game sprite atlas for DonKE, exactly 5 columns by 4 rows, twenty separately identifiable Black Clover character portraits with identical square cells aligned in a perfect rectangular grid. Every cell is an individual centered anime head and shoulders, expressive colored cel shading, appealing Japanese manga faces with dramatic violet lighting on a dark background. All faces at same scale, clearly framed in their cell, hair fully contained. No lettering, no labels, no names, gutters, text or frames. Left to right exact character order in each row: row 1 Nacht Faust black high ponytail, Finral Roulacase brown-and-green hair, Magna Swing pompadour and sunglasses, Gauche Adlai brown hair over eye, Vanessa Enoteca pink hair witch hat. Row 2 Charmy Pappitson small cheerful black topknot, Gordon Agrippa pale goth with black military cap, Grey short blue bob female, Zora Ideale red spikes black mask, Henry Legolant long pale blue hair birds. Row 3 Secre Swallowtail short black hair and two horns, Mimosa Vermillion orange curled hair, William Vangeance ornate feathered mask, Langris Vaude short light brown hair, Klaus Lunettes blue hair glasses. Row 4 Shiren Tium silver-haired broad serious man, Hamon Caseus round blond smiling man, Alecdora Sandler stern dark swept hair, Letoile Becquerel blonde braided woman and glasses, David Swallow sandy haired young man. This is a utilitarian game texture atlas to be sliced at exact 1/5 x and 1/4 y. Landscape 5:4 ratio.

Companion two-cell landscape 2:1 atlas of anime head portraits for the DonKE game, original cel shaded art, precisely two equal square images side by side, left Julius Novachrono from Black Clover, adult Wizard King short golden-blond hair purple eyes and blue six-pointed star on forehead, smiling curious face in high white gold collar; right Sekke Bronzazza from Black Clover with swept back light teal hair, a black headband with gold insignia and round blue goggles resting on his forehead, Green Mantis knight, cocky tilted grin. Chest-up centered, vivid purple rim lighting, very dark violet background, no text, no frame, consistent scale, each character in their own cell. Faces entirely contained.
