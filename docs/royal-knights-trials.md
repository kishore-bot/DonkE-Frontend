# DonkE Season 2 — Royal Knights Trials

Royal qualifiers test whether a squad can trust the person across the table. The player starts under scrutiny, plays a match caught between two brothers, then earns their seat as the tournament registers a name that nobody entered. The personal story resolves before the supernatural cliffhanger.

[Season pack](#a-season-pack) · [Store and medal shop](#b-store-and-medal-shop) · [Campaign chapters and art](#c-campaign-chapters-and-art) · [Asset manifest](#d-production-asset-manifest) · [Release checks](#e-release-checks-and-open-questions)

## Design direction

- **Season road.** Present the three acts as entries on a referee’s scorecard. Put the next available duel above the fold, with its objective in one sentence. A locked chapter gives its opening date or the name of the previous chapter to clear. The reward road uses the same stamped crests, with the coin payout and cosmetic slot visible without opening a tile.
- **Art.** Use tournament ink, pale brass and smoky plum over DonkE’s `#120f1c`. Crimson adds oxidized red for Asta and Langris. Tempest uses sea glass for Yuno, Noelle, Finral and Mimosa, with each character’s accent reserved for their action. The recurring image is a brass referee seal with a missing wedge. Its silhouette becomes an unsettling blank in the finale. Use original crest geometry and a distinct silhouette for each seat.
- **At the table.** Give a Strike three readable beats. Land the card, announce the cut, then move the pile to its recipient. Reserve the strongest pose for the confirmed Strike. Keep player names, card counts, scorecard stamps and the next action legible at 360 px. Give each chapter and possession state text and an icon alongside its color.
- **Mobile interaction.** At 390 × 844, keep the chapter action and dialogue advance in the thumb zone, with 44 px tap targets. Use a tinted solid for dialogue and cards, glass up to 8 px on floating chrome, and at most two blurred layers. Check 4.5:1 body and 3:1 large-text contrast against the busiest art or glass background. Reuse DonkE’s spatial spring for chapter transitions and a short opacity change for effects. Reduced motion shows the final pose and caption immediately. Reduced transparency uses the solid chrome fill. Use a static scene, readable caption and immediate duel action when media is unavailable. [Design study](design-study.md), [designer brief](designer-prompt.md).
- **Likeness review.** Every named Black Clover character and squad reference in this handoff is marked **Licence check required**. Apply that flag to visual likenesses, character and squad names, styling, voice performances and paid listings. Commission original poses, costumes, symbols, dialogue, music and performances. Direct actors with emotional intent and pace. Use original samples for any release preview.

## A. Season pack

### Pack definition and cast

**Assumption:** `royal-knights-trials` is the internal `anime_id`, following the project’s content-slug convention. `model_url` points to existing generic fallback rigs. The six named production rigs below go through published media and resolve by pack and character ID. [Manifest decoder](../src/features/season/schemas/season.ts), [story model loader](../src/features/story/components/StoryScene.tsx), [backend pack registry](../../DonkE-Backend/app/modules/progression/helpers/season_content.py).

```python
{
    "royal-trials-v1": SeasonPack(
        anime_id="royal-knights-trials",
        title="Royal Knights Trials",
        description=(
            "Win a place at the royal table through three trials of nerve and trust. "
            "At the final bell, a name no one entered appears on the scorecard."
        ),
        cast=(
            CharacterPreview(id="asta", name="Asta", title="Blank Page", stage_theme="crimson", model_url="/models/crimson-rig-v1.glb"),
            CharacterPreview(id="yuno", name="Yuno", title="Quiet Gale", stage_theme="tempest", model_url="/models/tempest-rig-v1.glb"),
            CharacterPreview(id="noelle", name="Noelle", title="Tide Guard", stage_theme="tempest", model_url="/models/tempest-rig-v1.glb"),
            CharacterPreview(id="langris", name="Langris", title="Fault Line", stage_theme="crimson", model_url="/models/crimson-rig-v1.glb"),
            CharacterPreview(id="finral", name="Finral", title="Open Door", stage_theme="tempest", model_url="/models/tempest-rig-v1.glb"),
            CharacterPreview(id="mimosa", name="Mimosa", title="First Bloom", stage_theme="tempest", model_url="/models/tempest-rig-v1.glb"),
        ),
        routes=("storm", "reef", "seal"),
    ),
}
```

| Cast member | Production GLB | Idle | Strike | Victory | Transform |
| --- | --- | --- | --- | --- | --- |
| Asta | `royal_asta_rig.glb` | He leans forward with the point planted and one heel impatiently raised. | He stamps, cuts upward in a short arc and holds the blade clear of his face. | He rests the blade against his shoulder and exhales through a wide grin. | He widens his stance as two charcoal ribbons pull taut from his gauntlet to the sword. |
| Yuno | `royal_yuno_rig.glb` | He balances a folded paper vane on one finger while his shoulders stay level. | He snaps two fingers open and sends a narrow jade ribbon diagonally across frame. | He catches the vane without looking and tucks it inside his collar. | He opens his palm and lets three ribbons align into one steady spiral behind him. |
| Noelle | `royal_noelle_rig.glb` | She keeps her chin high while a bead of water rolls from knuckle to knuckle. | She steps between the camera and the threat, sweeping a narrow silver wake outward. | She dismisses the floating bead and lets a private smile break her posture. | She sets both feet while curved ribbons join into a translucent guard at her side. |
| Langris | `royal_langris_rig.glb` | He holds one hand behind his back while the fingers of the other measure a gap. | He pinches a beveled rectangle shut on an exact diagonal. | He straightens his cuff, then allows himself a single satisfied nod. | He releases his measuring hand as staggered brass planes lock into a frame behind him. |
| Finral | `royal_finral_rig.glb` | He rocks on his heels while tracing the rim of a small turquoise opening. | He pivots sideways and shuts the opening against his palm with a soft sweep. | He opens his hand to let the last wisp through, then makes a relieved half bow. | He steps forward through a standing oval and holds it wide for the seat beside him. |
| Mimosa | `royal_mimosa_rig.glb` | She cradles a folded stem and watches the table over its tip. | She turns her wrist and draws a low, quick arc with the stem. | She uncurls her palm to reveal a small bloom and checks the opposite seat. | She lifts one hand as three broad petals unfold behind her shoulders. |

Export self-contained GLB 2.0 with embedded resources, one skinned character and the exact `Idle`, `Strike`, `Victory`, `Transform` clips. Target ≤2 MB per rig, with a hard export budget under 20 MB. Keep hands, eyes and the action silhouette readable in a portrait crop. Use a steady home pose, a readable one-shot hold and texture atlases. [Upload validation](../../DonkE-Backend/app/modules/story/helpers/media.py).

### Track and weekly challenges

**Assumption:** The event opens on an operator-approved date at 00:00 UTC. Act 1 opens at launch, Act 2 at launch + 7 days, Act 3 at launch + 14 days. Earning ends at launch + 21 days at 00:00 UTC. Display dates in the player’s local time and apply server UTC boundaries. The rival and finale require the previous clear.

Thirty tiers require `10 × tier` points and award `5 + tier` coins each. Tier 30 is 300 points. Claiming all tiers pays 615 coins. The tier 5 perk adds 10% to match coins. At tier 15 the Season Bank keeps one quarter of match coins. The tier 25 perk and cosmetic use the same emote.

| Tier | Points | Coins | Cosmetic | Direction |
| --- | ---: | ---: | --- | --- |
| 10 | 100 | 15 | **Referee’s Seal** · card back | Emboss a broken brass ring into plum card stock with a narrow ticket border. |
| 20 | 200 | 25 | **Seat Earned** · title | Award it to the player who made space for themselves under pressure. Render it as live text. |
| 25 | 250 | 30 | **Trial Stamp** · emote | `flourish`. Raise the palm, drop a single illustrated seal, then leave its missing wedge visible as the ink fades. |
| 30 | 300 | 35 | **Final Bell** · frame | A slim enamel frame with two brass brackets leaves the face and seat count clear. |

| Challenge key | Label | Stat | Target | Points |
| --- | --- | --- | ---: | ---: |
| `play_three` | Play three matches | `games` | 3 | 20 |
| `play_seven` | Play seven matches | `games` | 7 | 40 |
| `escape_twice` | Escape twice | `escapes` | 2 | 25 |
| `give_three_cuts` | Give three Strikes | `cuts` | 3 | 30 |
| `give_eight_cuts` | Give eight Strikes | `cuts` | 8 | 45 |
| `clear_the_bench` | Clear the Bench · escape four times | `escapes` | 4 | 15 |
| `referee_roll_call` | Referee’s Roll Call · play ten matches | `games` | 10 | 20 |

**Assumption:** The two extras are season-specific proposals using existing weekly counters. The base five offer 160 points per week. All seven offer 195. Qualifying story clears also contribute points, so review the resulting time to tier 30 before approving the extras. The current challenge list is shared across seasons. The tier labels and artwork require a lookup keyed by pack and earned reward. [Tier claims](../../DonkE-Backend/app/modules/progression/services/season_rewards.py), [challenge catalogue](../../DonkE-Backend/app/modules/progression/helpers/catalog.py).

### Chapter scripts

**Assumption:** These are playable, original side stories around the Royal Knights selection. The cutscenes show the named characters in fixed roles. If the selected duelist shares the rival’s identity, present their opponent as the tournament’s training echo with a distinct seat badge. The listed levels are editorial difficulty targets. The current backend chapter record has a rival, seed, prerequisite and rewards. Route comes from the request or the pack default. To ship these scripts, connect each chapter’s content and enforce its intended route at admission, including retries and shared attempts. [Chapter record](../../DonkE-Backend/app/modules/story/dto/chapter.py), [duel admission](../../DonkE-Backend/app/modules/story/services/duels.py), [objective rules](../../DonkE-Backend/app/modules/game/helpers/story_rules.py).

#### `trial` — Room at the Table

**Place** Royal capital scorers’ gallery · **Rival** Sekke, Bronze Stand-in · **Level** 1 · **Route** `storm` · Land at least one Strike and escape.

**Before**

1. **Narrator** — A clerk sets out two chairs. The waiting line stretches down the stairs.
2. **Sekke** — The chair by the window is taken. I put my gloves on it.
3. **Noelle** — Remarkable. Shall we ask your gloves to play?
4. **Asta** — I’ll take the wobbly one. It already sounds like it’s cheering.
5. **Sekke** — Keep your eyes on my side of the table. That’s where the winning is.
6. **Narrator** — The clerk sets down a chipped brass seal. Land a Strike, then empty your hand.

**Win**

1. **Sekke** — Fine. The gloves and I concede the chair.
2. **Noelle** — Leave it where it is. The next person in line can sit.
3. **Narrator** — The clerk stamps the scorecard. One wedge of the seal leaves no mark.

**Loss**

1. **Sekke** — I’d offer a seat, but my gloves are celebrating.
2. **Asta** — Save me the wobbly one. I’m coming back.
3. **Narrator** — On the next deal, watch for a suit you can’t follow. That’s your chance to Strike.

#### `rival` — Half a Step Apart

**Place** The glass footbridge · **Rival** Langris, Spatial Prodigy · **Level** 2 · **Route** `reef` · Escape after picking up at most one Strike pile.

**Before**

1. **Narrator** — The second table is halfway across a footbridge. There is room to pass only if someone makes room.
2. **Langris** — I signed for one opponent. Why are you here, Finral?
3. **Finral** — To make sure the far end of the bridge is still there.
4. **Mimosa** — I checked. You can both cross it.
5. **Langris** — Then let’s see who needs to be carried.
6. **Narrator** — Get to the far side with an empty hand. You can pick up one Strike pile at most.

**Win**

1. **Langris** — You left the middle open. I thought it was a mistake.
2. **Finral** — It’s where the rest of us walk.
3. **Narrator** — Langris takes one step to the side. Finral crosses without opening a portal.

**Loss**

1. **Langris** — You made three plans at once. Pick one next time.
2. **Finral** — I’m still here. Take the time you need.
3. **Narrator** — A high card of the led suit can put the whole pile in your lap. Read the seats before committing it.

#### `finale` — The Last Bell

**Place** Lantern Court · **Rival** Zora, Trap Referee · **Level** 3 · **Route** `seal` · Escape after a successful called Strike.

**Before**

1. **Narrator** — For the final, the stands go quiet. The clerk is missing, but the seal is on the table.
2. **Zora** — I put a bell under every chair. Only one of them’s a joke.
3. **Noelle** — You can explain that after we get everyone out of the stands.
4. **Mimosa** — The ink is warm. Did anyone see who signed this last line?
5. **Zora** — Call your cut before you make it. I want to hear you choose.
6. **Narrator** — Call a Strike when the table offers it. Make the call land, then escape.

**Win**

1. **Zora** — Good call. You picked a moment I couldn’t take back.
2. **Mimosa** — The scorecard just wrote a name. Nobody is holding the pen.
3. **Narrator** — The bell rings from the empty chair. The seal prints its missing wedge on its own.

**Loss**

1. **Zora** — The bell under my chair was the joke. Yours is just a bell.
2. **Noelle** — We can try again. I’ll wait right here.
3. **Narrator** — Wait until your card can make the Strike you intend to call. The bell will still be there.

### Cast voice and captions

Use the same line as the spoken recording and visible caption in each locale. Record three moments for each cast member in both languages. Aim for 1–3 seconds per line, with a close, dry read. Publish reviewed caption pairs before uploading the matching `moment:locale` recording. Use an original vocal performance for each character. Japanese lines are drafts for a native-language editorial pass. An unavailable recording leaves the caption readable. [Cue validation](../../DonkE-Backend/app/modules/story/helpers/lines.py), [cue publication](../../DonkE-Backend/app/modules/story/controllers/cues.py).

| Character | Moment | English | Japanese | Delivery · energy / pace / emotion |
| --- | --- | --- | --- | --- |
| Asta | `strike` | There! I found the gap! | そこだ！隙を見つけた！ | High / quick two beats / delighted surprise. |
| Asta | `victory` | I made it! Is the next table free? | やった！次の卓は空いてるか？ | Bright / quick, then a breath / eager relief. |
| Asta | `transform` | My hands stopped shaking. Let’s go. | 手の震えが止まった。行こう。 | Building / pause before the last beat / steady courage. |
| Yuno | `strike` | I saw the opening. | 隙が見えた。 | Low / clipped / certainty. |
| Yuno | `victory` | I’ll leave you a seat. | 席は空けておく。 | Low / easy / understated affection. |
| Yuno | `transform` | The wind has settled. So have I. | 風が凪いだ。俺も、もう迷わない。 | Medium / measured pause / composure. |
| Noelle | `strike` | Right where I wanted it. | 狙いどおりよ。 | Medium / crisp / pride barely hiding delight. |
| Noelle | `victory` | I said I’d get us through. | 切り抜けるって言ったでしょう。 | Medium / warm second half / protective pride. |
| Noelle | `transform` | Behind me. I can hold this. | 私の後ろへ。ここは私が支える。 | High / firm then steady / resolve. |
| Langris | `strike` | That closes the gap. | これで隙は消えた。 | Medium / precise / restrained satisfaction. |
| Langris | `victory` | Good. You made me work. | いいね。手こずらせてくれた。 | Low / deliberate / reluctant respect. |
| Langris | `transform` | I decide how far this goes. | どこまでやるかは僕が決める。 | Building / even / self-command. |
| Finral | `strike` | Sorry! Closing that now. | ごめん！今閉めるよ。 | Medium / breathless / apologetic mischief. |
| Finral | `victory` | Made it through in one piece. | 無事に抜けられたよ。 | Medium / unhurried exhale / relief. |
| Finral | `transform` | This time, I’ll hold it open. | 今度は、開けたまま支えるよ。 | Building / willing pause / quiet bravery. |
| Mimosa | `strike` | There’s your little opening. | ほら、小さな隙ができました。 | Medium / light lift / encouraging focus. |
| Mimosa | `victory` | We have time to catch our breath. | ひと息つく時間はありますね。 | Low / relaxed / shared relief. |
| Mimosa | `transform` | Stay close. I have room for you. | そばにいて。あなたの分の場所もあります。 | Medium / gentle, alert / protective warmth. |

## B. Store and medal shop

### Card skins

Keep standard suit shapes, corner rank, pip positions and card dimensions. Test the most overlapped hand with large text enabled. Put the character motif in the center wash and the outer edge, away from the rank and suit. Use one atlas per skin for the face treatment, pip accents and edge. A separately equipped card back keeps its center art.

| SKU | Label | Coins | Rarity | Art direction · face / pips / back edge |
| --- | --- | ---: | --- | --- |
| `asta_cinder_cut_skin` | Cinder Cut | 120 | Epic | Bone stock with a diagonal charcoal cut / dense ink suit marks / one muted ember seam. |
| `yuno_windfold_skin` | Windfold | 110 | Rare | Pale jade with folded-paper wind lines / sharp conventional pips / fine silver chevrons. |
| `noelle_tideglass_skin` | Tideglass | 110 | Rare | Frosted pearl with a low curved wave / solid navy and red suit marks / a sea-glass rim. |
| `yami_after_hours_skin` | After Hours | 140 | Legendary | Warm ivory marbled with plum ink / plain high-contrast pips / thin brushed copper corners. |
| `black_bulls_workshop_skin` | Bulls’ Workshop | 90 | Common | Workshop chalk marks on buff stock / block-printed pips / stitched oxblood corners. |
| `golden_dawn_daybreak_skin` | Dawn Ledger | 95 | Rare | Cream enamel with a sunline down the center / deep indigo and red pips / a double brass edge. |

### Character bundles

Each row bundles four specific items. The catalog block below sets their standalone prices. Preview the card back on a facedown stack and the frame, title and emote on the same sample seat. Show the total before purchase. A player with an owned item sees the remaining items and price before confirming.

| Bundle ID and label | Card back | Frame | Title | Emote | Standalone total | Bundle coins |
| --- | --- | --- | --- | --- | ---: | ---: |
| `asta_first_spark_bundle` · First Spark | `asta_cinder_ledger_back` · torn black folio with a glowing crease | `asta_forge_frame` · slim forge-iron corners | `asta_blank_page_title` · Blank Page | `asta_deck_sparks_emote` | 320 | 256 |
| `yuno_quiet_gale_bundle` · Quiet Gale | `yuno_vane_back` · suspended folded vane | `yuno_updraft_frame` · slim silver arcs | `yuno_high_roost_title` · High Roost | `yuno_paper_vane_emote` | 310 | 248 |
| `noelle_safe_harbor_bundle` · Safe Harbor | `noelle_tide_seal_back` · pearl droplet inside an etched tide mark | `noelle_pearl_frame` · low-contrast enamel body with a sharp sea-glass edge | `noelle_harbor_guard_title` · Harbor Guard | `noelle_tide_ring_emote` | 325 | 260 |
| `yami_late_watch_bundle` · Late Watch | `yami_night_watch_back` · closed lantern over ink wash | `yami_late_watch_frame` · thin black iron and copper | `yami_last_watch_title` · Last Watch | `yami_lantern_check_emote` | 340 | 272 |

**Assumption:** Bundles are proposed purchase offers at exactly 20% off. For partial ownership, price the unowned contents at 80% of their sum, rounded once to the nearest whole coin. Charge and grant the full set in one server transaction. The current `CatalogProduct` represents one item and one slot. Bundle IDs belong in a separate offer registry.

### Emotes

Each beat sheet shows **0–0.25 s / 0.25–0.65 s / 0.65–1.00 s**. Use the existing motion as the base and add a character-specific accent around the small seat portrait. Use text for the label and keep animation local to the triggering seat. The playful taunts are voluntary, self-directed reactions. Reduced motion displays the pose from the middle beat with the label.

| SKU | Label | Motion | Use | One-second beat sheet |
| --- | --- | --- | --- | --- |
| `asta_steady_grip_emote` | Steady Grip | `resolve` | Standard | Grip tightens / one ember rises / heel settles. |
| `asta_blade_tap_emote` | Blade Tap | `salute` | Standard | Thumb touches guard / tilt it toward the table / lower with a grin. |
| `asta_deck_sparks_emote` | Deck Sparks | `flourish` | Standard | Empty hand opens / ash curls into a fan / sparks dim together. |
| `asta_cut_clean_emote` | Cut Clean | `resolve` | Strike | Shoulder dips / a narrow red arc stops short / the card-sized afterimage softens. |
| `asta_extra_practice_emote` | Extra Practice | `salute` | Donkey taunt | Eyes widen at own stack / sheepish salute / return to ready stance. |
| `yuno_still_center_emote` | Still Center | `resolve` | Standard | Shoulder squares / jade wind draws a corner / the corner dissolves. |
| `yuno_small_nod_emote` | Small Nod | `salute` | Standard | Eyes lift / a single measured nod / eyes return to the hand. |
| `yuno_paper_vane_emote` | Paper Vane | `flourish` | Standard | Thumb flicks paper up / it rolls once / catch it on a finger. |
| `yuno_crosswind_emote` | Crosswind | `flourish` | Strike | Palm tips sideways / a diagonal ribbon crosses the portrait / the tail settles. |
| `yuno_more_to_sort_emote` | More to Sort | `salute` | Donkey taunt | Look at own stack / raise an eyebrow and square it / offer a tiny shrug. |
| `noelle_steady_tide_emote` | Steady Tide | `resolve` | Standard | A bead gathers / balance it on one knuckle / close the hand gently. |
| `noelle_court_bow_emote` | Court Bow | `salute` | Standard | Hand touches collar / make a crisp seated bow / straighten and smile. |
| `noelle_tide_ring_emote` | Tide Ring | `flourish` | Standard | Two fingers circle / a pearl wave completes one ring / it settles into a bead. |
| `noelle_breakwater_emote` | Breakwater | `resolve` | Strike | Wrist draws back / water folds into a short crest / the crest flattens. |
| `noelle_room_for_more_emote` | Room for More | `salute` | Donkey taunt | Inspect own stack / make room with royal composure / let a tiny laugh escape. |
| `yami_hold_the_line_emote` | Hold the Line | `resolve` | Standard | Lean in / an ink line firms beneath the hand / return to a loose stance. |
| `yami_captains_nod_emote` | Captain’s Nod | `salute` | Standard | Look up from table / tip the chin once / allow a half smile. |
| `yami_lantern_check_emote` | Lantern Check | `flourish` | Standard | Lift a closed lantern / rotate it to show one amber pane / set it down. |
| `yami_ink_cut_emote` | Ink Cut | `resolve` | Strike | Raise two fingers / chop a narrow ink line / gather the trail into a dot. |
| `yami_keeping_these_emote` | I’m Keeping These | `salute` | Donkey taunt | Draw own stack close / pat it with mock solemnity / lean back and grin. |

**Assumption:** Strike emotes preview manually and become eligible on a confirmed Strike. Donkey taunts are opt-in from the result screen for the player who finished as donkey. Register SKU, label and motion with the ownership and display paths before offering the items. Strike and result triggers are new wiring. [Season emote registry](../../DonkE-Backend/app/modules/progression/services/emotes.py), [table reaction](../src/features/table/components/TableReaction.tsx).

### Festival items

Use annual, inclusive UTC windows. The festival art celebrates the seasonal object and the local tradition through original magic-knight guild craft.

| SKU | Festival window | Slot | Coins | Direction |
| --- | --- | --- | ---: | --- |
| `vishu_kani_light_frame` | Vishu · Apr 1–20 | `frame` | 100 | A still-life border of yellow kani konna and an oil lamp reflected in a brass mirror. Keep the portrait unobstructed. |
| `onam_pookalam_seal_back` | Onam · Aug 15–Sep 15 | `card_back` | 120 | Petal rings form a pookalam around a brass guild seal. Indigo stock keeps the golden and pink flowers legible. |
| `christmas_window_lantern_back` | Christmas · Dec 10–Jan 5 | `card_back` | 105 | A folded paper star lantern lights a knight-school window. Use warm paper against a deep blue evening. |

### Coin catalogue additions

These 41 entries use the current `CatalogProduct` constructor. Keep rarity, emote motion and artwork in presentation metadata. [Catalogue type](../../DonkE-Backend/app/modules/progression/dto/catalog.py), [store service](../../DonkE-Backend/app/modules/progression/services/store.py).

```python
{
    "asta_cinder_cut_skin": CatalogProduct("Cinder Cut", "card_skin", 120),
    "yuno_windfold_skin": CatalogProduct("Windfold", "card_skin", 110),
    "noelle_tideglass_skin": CatalogProduct("Tideglass", "card_skin", 110),
    "yami_after_hours_skin": CatalogProduct("After Hours", "card_skin", 140),
    "black_bulls_workshop_skin": CatalogProduct("Bulls’ Workshop", "card_skin", 90),
    "golden_dawn_daybreak_skin": CatalogProduct("Dawn Ledger", "card_skin", 95),
    "asta_cinder_ledger_back": CatalogProduct("Cinder Ledger", "card_back", 90),
    "asta_forge_frame": CatalogProduct("Forge Frame", "frame", 105),
    "asta_blank_page_title": CatalogProduct("Blank Page", "title", 55),
    "yuno_vane_back": CatalogProduct("Folded Vane", "card_back", 90),
    "yuno_updraft_frame": CatalogProduct("Updraft Frame", "frame", 100),
    "yuno_high_roost_title": CatalogProduct("High Roost", "title", 55),
    "noelle_tide_seal_back": CatalogProduct("Tide Seal", "card_back", 95),
    "noelle_pearl_frame": CatalogProduct("Pearl Frame", "frame", 105),
    "noelle_harbor_guard_title": CatalogProduct("Harbor Guard", "title", 60),
    "yami_night_watch_back": CatalogProduct("Night Watch", "card_back", 100),
    "yami_late_watch_frame": CatalogProduct("Late Watch Frame", "frame", 110),
    "yami_last_watch_title": CatalogProduct("Last Watch", "title", 60),
    "asta_steady_grip_emote": CatalogProduct("Steady Grip", "emote", 45),
    "asta_blade_tap_emote": CatalogProduct("Blade Tap", "emote", 50),
    "asta_deck_sparks_emote": CatalogProduct("Deck Sparks", "emote", 70),
    "asta_cut_clean_emote": CatalogProduct("Cut Clean", "emote", 80),
    "asta_extra_practice_emote": CatalogProduct("Extra Practice", "emote", 55),
    "yuno_still_center_emote": CatalogProduct("Still Center", "emote", 45),
    "yuno_small_nod_emote": CatalogProduct("Small Nod", "emote", 50),
    "yuno_paper_vane_emote": CatalogProduct("Paper Vane", "emote", 65),
    "yuno_crosswind_emote": CatalogProduct("Crosswind", "emote", 80),
    "yuno_more_to_sort_emote": CatalogProduct("More to Sort", "emote", 55),
    "noelle_steady_tide_emote": CatalogProduct("Steady Tide", "emote", 45),
    "noelle_court_bow_emote": CatalogProduct("Court Bow", "emote", 50),
    "noelle_tide_ring_emote": CatalogProduct("Tide Ring", "emote", 65),
    "noelle_breakwater_emote": CatalogProduct("Breakwater", "emote", 80),
    "noelle_room_for_more_emote": CatalogProduct("Room for More", "emote", 55),
    "yami_hold_the_line_emote": CatalogProduct("Hold the Line", "emote", 45),
    "yami_captains_nod_emote": CatalogProduct("Captain’s Nod", "emote", 50),
    "yami_lantern_check_emote": CatalogProduct("Lantern Check", "emote", 70),
    "yami_ink_cut_emote": CatalogProduct("Ink Cut", "emote", 80),
    "yami_keeping_these_emote": CatalogProduct("I’m Keeping These", "emote", 55),
    "vishu_kani_light_frame": CatalogProduct("Vishu Kani Light", "frame", 100, "Vishu", ((4, 1), (4, 20))),
    "onam_pookalam_seal_back": CatalogProduct("Onam Pookalam Seal", "card_back", 120, "Onam", ((8, 15), (9, 15))),
    "christmas_window_lantern_back": CatalogProduct("Christmas Window Lantern", "card_back", 105, "Christmas", ((12, 10), (1, 5))),
}
```

### Medal shop

Use the existing signature and charm keys and prices. The shop offers the pair for the active hero. A purchased charm adds one medal for each qualifying completed game credited to its hero during the season. Build each signature on an existing motion family and preserve its hero restriction. The names below are proposed display copy for the shop and preview. [Medal shop rules](../../DonkE-Backend/app/modules/progression/services/medals.py), [character eligibility](../src/domain/eventEmotes.ts).

| Hero | Signature · 3 medals | Performance | Charm · 4 medals | Charm art |
| --- | --- | --- | --- | --- |
| Asta | `signature:asta:emote` · Hilt Spark | `resolve` · bring the hilt upright as a single ember sticks to the pommel. | `charm:asta` · Forge Tag | Iron offcut hung on a red cord. |
| Yuno | `signature:yuno:emote` · Wind at Rest | `flourish` · a ribbon straightens from fingertip to fingertip and goes quiet. | `charm:yuno` · Silver Vane | Folded silver pennant. |
| Noelle | `signature:noelle:emote` · Harbor Crest | `resolve` · a bead flows into a guard around the raised wrist. | `charm:noelle` · Pearl Drop | Pearl bead held in enamel claws. |
| Langris | `signature:langris:emote` · Exact Measure | `salute` · straighten two brass edges until they register with a click. | `charm:langris` · Brass Aperture | Small square pierced on one diagonal. |
| Finral | `signature:finral:emote` · After You | `salute` · hold open a blue oval and incline his head toward it. | `charm:finral` · Open Gate | Turquoise oval with one open hinge. |
| Mimosa | `signature:mimosa:emote` · Room to Bloom | `flourish` · open her palm and unfold a small apricot flower. | `charm:mimosa` · Seed Locket | Apricot enamel seed in a leaf-shaped case. |

## C. Campaign chapters and art

### Seven stage briefs

One self-contained GLB per stage, under 2 MB. Frame the duel on a narrow phone first, with readable characters near center, a quiet band behind dialogue and the main prop silhouettes visible at a glance. Bake depth and texture into the stage. Use the video controls for playback and keep cutscenes skippable. All props and locations use original layouts.

| Chapter | Stage asset | Setting | Lighting | Three hero props |
| --- | --- | --- | --- | --- |
| Yuno `night` | `yuno_night_stage` | Stone bell yard above Hage, viewed down an uneven stair toward the open gate. | Moon-blue wall, warm window slits, thin white rim light on the stair. | Unhung bell / tilting rain barrel / chipped boundary post. |
| Yuno `candidate` | `yuno_candidate_stage` | Royal capital qualifier lane between two narrow stands, scored like a fencing piste. | White morning key, cool clear shadows, pale gold bounce from the stands. | Brass starting plate / stacked pennant racks / judge’s lacquered stool. |
| Yuno `place` | `yuno_place_stage` | Golden Dawn’s upper practice room, with a distant capital skyline visible through tall shutters. | Stripes of warm window light against a quiet jade room. | Pivoting training shutter / practice ribbon spool / wooden score rail. |
| Yuno `dungeon` | `yuno_dungeon_stage` | An upper air shaft with a landing above the flooded dungeon floor. | Desaturated emerald up-light with a single pale shaft from above. | Stone vane / cracked bridge counterweight / twin crystal bollards. |
| Asta `exam` | `asta_exam_stage` | First-call entrance court beyond the royal capital cloakroom, the stands rising behind dusty paving. | Baked amber sidelight with broad lavender shade and a clear center lane. | Crooked lane placard / empty broom rack / canvas practice shield. |
| Asta `saussy` | `asta_saussy_stage` | A frosted junction on the village’s evacuation route, looking uphill toward the safe houses. | Blue ice bounce, one warm doorway, milky low horizon. | Abandoned soup cart / iced well crank / rope-marked shelter gate. |
| Asta `dungeon` | `asta_dungeon_stage` | The flooded lower crossing, with two routes bracketed by tilted pillars. | Warm handrail lamps against lilac crystal reflections bring out the dark footpath. | Half-submerged gong / chipped stone winch / crystal gate wedge. |

### Yuno fight clips

Each clip is **12 seconds**, portrait-first, with five shots on the same timeline. Use original layouts and choreography. Keep the opening and final frames legible on mute. End on an opening or a counter so the played duel decides the result.

| Chapter and asset | 0–2 s · establish | 2–4 s · pressure | 4–7 s · read | 7–10 s · answer | 10–12 s · hold |
| --- | --- | --- | --- | --- | --- |
| `night` · `yuno_night_fight` | Looking through the bell arch, Yuno sets his elbow on a boundary post. | Revchi’s chain hooks the post and gives it a hard tug. | Yuno notices slack travelling along the chain and faces the other way. | His wind nudges the chain’s loose loop around the bell lip. | The bell sounds once. Yuno keeps his open hand poised. |
| `candidate` · `yuno_candidate_fight` | The lane flag rises between Yuno and Salim. | Salim charges the brass lane studs, one after another. | Yuno follows their light and slides to the one dark square. | A paper vane rides his crosswind and drops across the last lit stud. | The studs fall quiet. Both duelists take a fresh stance. |
| `place` · `yuno_place_fight` | Three shutters open onto a narrow training lane. | Klaus raises a practice rail as the senior knight closes from the other side. | Yuno catches sight of a ribbon lifting along a high air channel. | He threads a wind ribbon through the shutters and tips the rail gently back. | The footpath clears. Klaus lifts his eyes and gives Yuno the next move. |
| `dungeon` · `yuno_dungeon_fight` | A crystal shadow crosses the upper landing. | Mars braces the exit pillar as Lotus fills the corridor with smoke. | Yuno drops a paper vane and watches it fly up against the smoke. | He draws the plume toward the ceiling and exposes a second route. | Counterweight and vane rise together. Mars turns toward the new opening. |

### Yuno chapter voice

**Assumption:** Chapter cues are English originals for the first campaign audio pass. They are distinct from the bilingual season cues. Use outcome-confirmed triggers for Strike and victory. Transform is an optional scene beat to record now and connect if the chapter scene exposes it. Each line fits a 1–3 second read.

| Chapter | Moment | Line | Delivery |
| --- | --- | --- | --- |
| `night` | `strike` | The chain went slack. Now. | Quiet, clipped, alert. |
| `night` | `victory` | Leave the bell. Let it ring. | Low and slow, with relief on the last word. |
| `night` | `transform` | The wind found a way in. | A steady breath tipped toward wonder. |
| `candidate` | `strike` | Your step gave it away. | Precise, brisk, without contempt. |
| `candidate` | `victory` | I’ll make that seat count. | A level promise, with a pause after the first phrase. |
| `candidate` | `transform` | No more holding my breath. | Start close, then release the last syllable. |
| `place` | `strike` | There’s a gap above the rail. | Calm discovery, quick and specific. |
| `place` | `victory` | Klaus, let’s run it again. | Gentle confidence and an audible half smile. |
| `place` | `transform` | I can carry my part. | Quiet certainty, unhurried. |
| `dungeon` | `strike` | Follow the draft. | Low, urgent and clean. |
| `dungeon` | `victory` | Good. Everyone’s across. | Measured exhale with warmth on “everyone.” |
| `dungeon` | `transform` | Let the whole room breathe. | Firm, spacious delivery with a soft finish. |

The current campaign 3D scene renders Asta, renders Revchi at Hage, and builds other environments procedurally. Clip playback expects bundled WebM, and campaign dialogue audio uses an Asta-specific player. Add hero-aware actors and chapter-aware bucket media resolution before shipping the seven stages, four clips and twelve recordings. Keep the existing text and scene fallback available during rollout. [Campaign scene](../src/features/story/components/CampaignScene.tsx), [video player](../src/features/story/components/CampaignStageView.tsx), [campaign voice player](../src/features/story/components/AstaVoice.tsx).

### Rival portraits

Deliver **512 × 512 WebP under 80 KB** per rival. Frame the head and shoulders within the central safe area for round cropping. Keep the eyes and massing distinct at seat size. Give each an original costume detail and a different head angle.

| Asset ID | Rival | Pose and expression | Palette and element |
| --- | --- | --- | --- |
| `revchi_portrait` | Revchi | Chin slightly raised, shoulder turned away, one link caught under a gloved thumb. A watchful half smile. | Tarnished bronze, rust and grape black. A chain curves around the outside of frame. |
| `heath_portrait` | Heath | Square to camera, arms held close, eyes fixed above the viewer. A thin, controlled frown. | Ice blue, off-white and navy. Translucent facet behind one shoulder. |
| `mars_portrait` | Mars | Body turned left, head set toward the lens, hand resting at a high collar. A guarded gaze. | Mauve, mineral pink and slate. Cut crystal at the collar. |
| `lotus_portrait` | Lotus | Leaning in from one corner with a hand near his sleeve like he’s about to produce something. Knowing, amused eyes. | Smoke lavender, warm cream and charcoal. One soft ribbon of haze. |
| `salim_portrait` | Salim | Neck extended and chin tilted in challenge, two fingers holding a brass fastener. The smile is a little too sure. | Citron, ink and warm brass. One thin stepped lightning path. |

### Next campaign arc · The Borrowed Seats

**Assumption:** This is a four-chapter Asta epilogue about the elf reincarnation, in the current `StoryChapter` shape. It opens after Asta’s `dungeon` clear. The tournament cliffhanger introduces it, and its permanent campaign unlock follows the campaign journal. Level uses `easy`, `medium` and `hard` in this client. Apply named character dialogue and the switch to this campaign route only. [Campaign types](../src/features/story/types.ts), [existing script](../src/features/story/helpers/script.ts), [signed-in campaign gates](../../DonkE-Backend/app/modules/progression/services/arcs.py).

**Seat switch.** In each chapter, one designated allied bot changes allegiance after the first resolved trick while that seat is active. The designated seats are Klaus, Luck, Langris and William in chapter order. Show “{name} has turned” above the seat, replace its allied badge with a rival badge, and let its AI favor its own escape over assisting the player on subsequent turns. Assistance means breaking ties among legal choices using public table state in the player’s favor. Keep the seat, cards, turn order, legal moves and standard escape condition intact. If the designated bot has already escaped, skip the switch. Record one authoritative switch event per match and replay it on resume and in replay. Baseline campaign handles each bot as an opponent, so this behavior needs explicit server, replay and client support.

```ts
import type { StoryChapter } from '../types';

export const borrowedSeats = [
  {
    id: 'ink_at_roll_call',
    title: 'Ink at Roll Call',
    place: 'Lantern Court annex',
    level: 'easy',
    rivals: ['Klaus', 'Alecdora'],
    before: [
      { who: 'Narrator', text: 'The clerk’s empty chair has been moved to a room with no door.' },
      { who: 'Klaus', text: 'Stay beside me. I know the people on this list.' },
      { who: 'Asta', text: 'Then why did the list write you down twice?' },
    ],
    win: [
      { who: 'Klaus', text: 'I remember dealing. The rest feels like reading somebody’s mail.' },
      { who: 'Asta', text: 'Then we’ll find the person who sent it.' },
    ],
    lose: [
      { who: 'Asta', text: 'I saw your badge turn. Next time I’m watching the cards first.' },
      { who: 'Narrator', text: 'The ink dries and the list waits for another deal.' },
    ],
  },
  {
    id: 'hold_the_door',
    title: 'Hold the Door',
    place: 'Black Bulls repair hall',
    level: 'medium',
    rivals: ['Luck', 'Gauche'],
    before: [
      { who: 'Luck', text: 'I saved you the chair with all four legs.' },
      { who: 'Asta', text: 'That’s the nicest threat I’ve heard all day.' },
      { who: 'Narrator', text: 'For a moment, Luck’s shadow leans toward a different table.' },
    ],
    win: [
      { who: 'Luck', text: 'Did I move your chair?' },
      { who: 'Asta', text: 'Just a bit. Help me put it back.' },
    ],
    lose: [
      { who: 'Asta', text: 'You can keep the good chair for a minute, Luck.' },
      { who: 'Narrator', text: 'Asta wedges the door open and sits down for another deal.' },
    ],
  },
  {
    id: 'bridge_of_two_names',
    title: 'Bridge of Two Names',
    place: 'Royal aqueduct crossing',
    level: 'hard',
    rivals: ['Langris', 'Shiren', 'Hamon'],
    before: [
      { who: 'Finral', text: 'He asked me to come. He used my name this time.' },
      { who: 'Langris', text: 'You don’t need an invitation to stand with me.' },
      { who: 'Asta', text: 'Then don’t let that other voice choose who gets a seat.' },
    ],
    win: [
      { who: 'Langris', text: 'I heard you through it. That was the irritating part.' },
      { who: 'Finral', text: 'Good. I’ll be irritating right here.' },
    ],
    lose: [
      { who: 'Finral', text: 'Let’s give him room. This bridge goes both ways.' },
      { who: 'Asta', text: 'I’ll deal when you’re ready.' },
    ],
  },
  {
    id: 'names_in_the_margin',
    title: 'Names in the Margin',
    place: 'Royal records vault',
    level: 'hard',
    rivals: ['William', 'Patri', 'Rades'],
    before: [
      { who: 'William', text: 'The old roster has names the royal records left out.' },
      { who: 'Patri', text: 'I don’t need your chair. I need you to read the whole page.' },
      { who: 'Asta', text: 'I can do both. Deal first. Then hand me that book.' },
    ],
    win: [
      { who: 'Asta', text: 'This table is clear. Leave the names where we can see them.' },
      { who: 'Narrator', text: 'William opens the vault shutters. A second bell answers from deeper in the city.' },
    ],
    lose: [
      { who: 'Patri', text: 'A page doesn’t turn just because you want it to.' },
      { who: 'Asta', text: 'Then I’ll finish reading this one. Deal again.' },
    ],
  },
] satisfies StoryChapter[];
```

## D. Production asset manifest

**Bucket delivery (December 2026).** All 52 files in `season-assets/royal-trials-v1/` are in the season media bucket under `seasons/royal-trials-v1/{character_or_category}/{asset_id}-{sha256}.{ext}`. The backend lists each production ID against its object key in [pack_assets.py](../../DonkE-Backend/app/modules/story/helpers/pack_assets.py) and serves it at `/api/v1/story/packs/royal-trials-v1/assets/{asset_id}`, a redirect to a five-minute signed URL that browsers may reuse for four minutes. To replace a file, upload it under its new hash and change its key in that table. The local folder is ignored by git until the licence check clears the artwork for the public repository.

Wired in the client:

- **Season cast.** The six rigs are the `royal-trials-v1` cast models. The scene endpoint returns the bucket rig until an admin upload is approved for that character.
- **Chapters.** The server runs `trial`, `rival` and `finale` with fixed routes `storm`, `reef` and `seal`, and rejects any other route.
- **Store.** The six card skins are catalog items at the prices above. The equipped skin's card stock art replaces the face stock in the hand; its CSS pattern shows while the art loads.
- **Scorecard.** The key art heads the live Trials scorecard.
- **Campaign.** Yuno's four chapters show their 3D set and play their motion comic with its still as the poster. Revchi, Heath, Mars, Lotus and Salim speak with their portraits.

Still to connect: Asta's three stage sets (her chapters keep the procedural arena and its animated rivals), the bundle card backs and frames, the festival and tier-reward art, and the medal charms. Each needs catalog or reward entries before it has a place to show.

**Assumption:** Keep new assets off the first-screen path. The existing public assets supply the generic rig fallbacks. The 20 store emotes, six medal signatures and tier emote use the described motion and effects in code. Titles use text, and bundles reuse the four item previews. These treatments require no separate media files.

- **Admin bucket** uses the approved season-media workflow for character rigs and seasonal voice. The API assigns a UUID on upload. For example, `royal_asta_rig` is the production ID, while its object key is `seasons/royal-trials-v1/asta/{uuid}-{sha256}.glb`. Record the UUID against the production ID after approval. Voice uses mono 24 kHz, 16-bit PCM WAV as the working export. The upload cap is 4 MiB and 30 seconds. Approve captions first, then upload and publish the two recordings against their locale slots.
- **Bucket delivery needed** specifies the desired location `seasons/royal-trials-v1/{character_or_category}/{asset_id}-{sha256}.{ext}` for campaign and cosmetic media. Each row supplies the character or category segment. The current uploader accepts cast `model` and the six `moment:locale` slots. A server-managed manifest and signed delivery for campaign environments, fight clips, portraits, chapter voice and purchasable images are release dependencies. Preserve the production ID when connecting each client screen to its approved file. [Season media controller](../../DonkE-Backend/app/modules/story/controllers/media.py), [media validator](../../DonkE-Backend/app/modules/story/helpers/media.py).

| asset_id | Type | Use | Size budget | Storage |
| --- | --- | --- | --- | --- |
| `royal_asta_rig` | `glb` | Asta · season scene rig | ≤2 MB target, <20 MB | Admin bucket / `asta` / `model` |
| `royal_asta_strike_en` | `wav` | Asta · strike cue (en) | ≤150 KB | Admin bucket / `asta` / `strike:en` |
| `royal_asta_strike_ja` | `wav` | Asta · strike cue (ja) | ≤150 KB | Admin bucket / `asta` / `strike:ja` |
| `royal_asta_victory_en` | `wav` | Asta · victory cue (en) | ≤150 KB | Admin bucket / `asta` / `victory:en` |
| `royal_asta_victory_ja` | `wav` | Asta · victory cue (ja) | ≤150 KB | Admin bucket / `asta` / `victory:ja` |
| `royal_asta_transform_en` | `wav` | Asta · transform cue (en) | ≤150 KB | Admin bucket / `asta` / `transform:en` |
| `royal_asta_transform_ja` | `wav` | Asta · transform cue (ja) | ≤150 KB | Admin bucket / `asta` / `transform:ja` |
| `royal_yuno_rig` | `glb` | Yuno · season scene rig | ≤2 MB target, <20 MB | Admin bucket / `yuno` / `model` |
| `royal_yuno_strike_en` | `wav` | Yuno · strike cue (en) | ≤150 KB | Admin bucket / `yuno` / `strike:en` |
| `royal_yuno_strike_ja` | `wav` | Yuno · strike cue (ja) | ≤150 KB | Admin bucket / `yuno` / `strike:ja` |
| `royal_yuno_victory_en` | `wav` | Yuno · victory cue (en) | ≤150 KB | Admin bucket / `yuno` / `victory:en` |
| `royal_yuno_victory_ja` | `wav` | Yuno · victory cue (ja) | ≤150 KB | Admin bucket / `yuno` / `victory:ja` |
| `royal_yuno_transform_en` | `wav` | Yuno · transform cue (en) | ≤150 KB | Admin bucket / `yuno` / `transform:en` |
| `royal_yuno_transform_ja` | `wav` | Yuno · transform cue (ja) | ≤150 KB | Admin bucket / `yuno` / `transform:ja` |
| `royal_noelle_rig` | `glb` | Noelle · season scene rig | ≤2 MB target, <20 MB | Admin bucket / `noelle` / `model` |
| `royal_noelle_strike_en` | `wav` | Noelle · strike cue (en) | ≤150 KB | Admin bucket / `noelle` / `strike:en` |
| `royal_noelle_strike_ja` | `wav` | Noelle · strike cue (ja) | ≤150 KB | Admin bucket / `noelle` / `strike:ja` |
| `royal_noelle_victory_en` | `wav` | Noelle · victory cue (en) | ≤150 KB | Admin bucket / `noelle` / `victory:en` |
| `royal_noelle_victory_ja` | `wav` | Noelle · victory cue (ja) | ≤150 KB | Admin bucket / `noelle` / `victory:ja` |
| `royal_noelle_transform_en` | `wav` | Noelle · transform cue (en) | ≤150 KB | Admin bucket / `noelle` / `transform:en` |
| `royal_noelle_transform_ja` | `wav` | Noelle · transform cue (ja) | ≤150 KB | Admin bucket / `noelle` / `transform:ja` |
| `royal_langris_rig` | `glb` | Langris · season scene rig | ≤2 MB target, <20 MB | Admin bucket / `langris` / `model` |
| `royal_langris_strike_en` | `wav` | Langris · strike cue (en) | ≤150 KB | Admin bucket / `langris` / `strike:en` |
| `royal_langris_strike_ja` | `wav` | Langris · strike cue (ja) | ≤150 KB | Admin bucket / `langris` / `strike:ja` |
| `royal_langris_victory_en` | `wav` | Langris · victory cue (en) | ≤150 KB | Admin bucket / `langris` / `victory:en` |
| `royal_langris_victory_ja` | `wav` | Langris · victory cue (ja) | ≤150 KB | Admin bucket / `langris` / `victory:ja` |
| `royal_langris_transform_en` | `wav` | Langris · transform cue (en) | ≤150 KB | Admin bucket / `langris` / `transform:en` |
| `royal_langris_transform_ja` | `wav` | Langris · transform cue (ja) | ≤150 KB | Admin bucket / `langris` / `transform:ja` |
| `royal_finral_rig` | `glb` | Finral · season scene rig | ≤2 MB target, <20 MB | Admin bucket / `finral` / `model` |
| `royal_finral_strike_en` | `wav` | Finral · strike cue (en) | ≤150 KB | Admin bucket / `finral` / `strike:en` |
| `royal_finral_strike_ja` | `wav` | Finral · strike cue (ja) | ≤150 KB | Admin bucket / `finral` / `strike:ja` |
| `royal_finral_victory_en` | `wav` | Finral · victory cue (en) | ≤150 KB | Admin bucket / `finral` / `victory:en` |
| `royal_finral_victory_ja` | `wav` | Finral · victory cue (ja) | ≤150 KB | Admin bucket / `finral` / `victory:ja` |
| `royal_finral_transform_en` | `wav` | Finral · transform cue (en) | ≤150 KB | Admin bucket / `finral` / `transform:en` |
| `royal_finral_transform_ja` | `wav` | Finral · transform cue (ja) | ≤150 KB | Admin bucket / `finral` / `transform:ja` |
| `royal_mimosa_rig` | `glb` | Mimosa · season scene rig | ≤2 MB target, <20 MB | Admin bucket / `mimosa` / `model` |
| `royal_mimosa_strike_en` | `wav` | Mimosa · strike cue (en) | ≤150 KB | Admin bucket / `mimosa` / `strike:en` |
| `royal_mimosa_strike_ja` | `wav` | Mimosa · strike cue (ja) | ≤150 KB | Admin bucket / `mimosa` / `strike:ja` |
| `royal_mimosa_victory_en` | `wav` | Mimosa · victory cue (en) | ≤150 KB | Admin bucket / `mimosa` / `victory:en` |
| `royal_mimosa_victory_ja` | `wav` | Mimosa · victory cue (ja) | ≤150 KB | Admin bucket / `mimosa` / `victory:ja` |
| `royal_mimosa_transform_en` | `wav` | Mimosa · transform cue (en) | ≤150 KB | Admin bucket / `mimosa` / `transform:en` |
| `royal_mimosa_transform_ja` | `wav` | Mimosa · transform cue (ja) | ≤150 KB | Admin bucket / `mimosa` / `transform:ja` |
| `yuno_night_stage` | `glb` | Yuno · night scene | <2 MB | Bucket delivery needed / `yuno` |
| `yuno_night_fight` | `webm` | Yuno · night fight clip | ≤1.5 MB / 12 s | Bucket delivery needed / `yuno` |
| `yuno_night_strike_en` | `wav` | Yuno · night strike | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_night_victory_en` | `wav` | Yuno · night victory | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_night_transform_en` | `wav` | Yuno · night transform | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_candidate_stage` | `glb` | Yuno · candidate scene | <2 MB | Bucket delivery needed / `yuno` |
| `yuno_candidate_fight` | `webm` | Yuno · candidate fight clip | ≤1.5 MB / 12 s | Bucket delivery needed / `yuno` |
| `yuno_candidate_strike_en` | `wav` | Yuno · candidate strike | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_candidate_victory_en` | `wav` | Yuno · candidate victory | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_candidate_transform_en` | `wav` | Yuno · candidate transform | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_place_stage` | `glb` | Yuno · place scene | <2 MB | Bucket delivery needed / `yuno` |
| `yuno_place_fight` | `webm` | Yuno · place fight clip | ≤1.5 MB / 12 s | Bucket delivery needed / `yuno` |
| `yuno_place_strike_en` | `wav` | Yuno · place strike | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_place_victory_en` | `wav` | Yuno · place victory | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_place_transform_en` | `wav` | Yuno · place transform | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_dungeon_stage` | `glb` | Yuno · dungeon scene | <2 MB | Bucket delivery needed / `yuno` |
| `yuno_dungeon_fight` | `webm` | Yuno · dungeon fight clip | ≤1.5 MB / 12 s | Bucket delivery needed / `yuno` |
| `yuno_dungeon_strike_en` | `wav` | Yuno · dungeon strike | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_dungeon_victory_en` | `wav` | Yuno · dungeon victory | ≤150 KB | Bucket delivery needed / `yuno` |
| `yuno_dungeon_transform_en` | `wav` | Yuno · dungeon transform | ≤150 KB | Bucket delivery needed / `yuno` |
| `asta_exam_stage` | `glb` | Asta · exam scene | <2 MB | Bucket delivery needed / `asta` |
| `asta_saussy_stage` | `glb` | Asta · saussy scene | <2 MB | Bucket delivery needed / `asta` |
| `asta_dungeon_stage` | `glb` | Asta · dungeon scene | <2 MB | Bucket delivery needed / `asta` |
| `revchi_portrait` | `webp` | Revchi · rival portrait | 512 × 512 / <80 KB | Bucket delivery needed / `revchi` |
| `heath_portrait` | `webp` | Heath · rival portrait | 512 × 512 / <80 KB | Bucket delivery needed / `heath` |
| `mars_portrait` | `webp` | Mars · rival portrait | 512 × 512 / <80 KB | Bucket delivery needed / `mars` |
| `lotus_portrait` | `webp` | Lotus · rival portrait | 512 × 512 / <80 KB | Bucket delivery needed / `lotus` |
| `salim_portrait` | `webp` | Salim · rival portrait | 512 × 512 / <80 KB | Bucket delivery needed / `salim` |
| `asta_cinder_cut_skin` | `webp` | Asta · card skin atlas | 1024 × 1024 / ≤150 KB | Bucket delivery needed / `asta` |
| `yuno_windfold_skin` | `webp` | Yuno · card skin atlas | 1024 × 1024 / ≤150 KB | Bucket delivery needed / `yuno` |
| `noelle_tideglass_skin` | `webp` | Noelle · card skin atlas | 1024 × 1024 / ≤150 KB | Bucket delivery needed / `noelle` |
| `yami_after_hours_skin` | `webp` | Yami · card skin atlas | 1024 × 1024 / ≤150 KB | Bucket delivery needed / `yami` |
| `black_bulls_workshop_skin` | `webp` | Black bulls · card skin atlas | 1024 × 1024 / ≤150 KB | Bucket delivery needed / `black_bulls` |
| `golden_dawn_daybreak_skin` | `webp` | Golden dawn · card skin atlas | 1024 × 1024 / ≤150 KB | Bucket delivery needed / `golden_dawn` |
| `asta_cinder_ledger_back` | `webp` | Asta bundle · card back | 256 × 384 / ≤40 KB | Bucket delivery needed / `asta` |
| `asta_forge_frame` | `webp` | Asta bundle · frame | 256 × 256 / ≤35 KB | Bucket delivery needed / `asta` |
| `yuno_vane_back` | `webp` | Yuno bundle · card back | 256 × 384 / ≤40 KB | Bucket delivery needed / `yuno` |
| `yuno_updraft_frame` | `webp` | Yuno bundle · frame | 256 × 256 / ≤35 KB | Bucket delivery needed / `yuno` |
| `noelle_tide_seal_back` | `webp` | Noelle bundle · card back | 256 × 384 / ≤40 KB | Bucket delivery needed / `noelle` |
| `noelle_pearl_frame` | `webp` | Noelle bundle · frame | 256 × 256 / ≤35 KB | Bucket delivery needed / `noelle` |
| `yami_night_watch_back` | `webp` | Yami bundle · card back | 256 × 384 / ≤40 KB | Bucket delivery needed / `yami` |
| `yami_late_watch_frame` | `webp` | Yami bundle · frame | 256 × 256 / ≤35 KB | Bucket delivery needed / `yami` |
| `vishu_kani_light_frame` | `webp` | Vishu · frame | 256 × 256 / ≤35 KB | Bucket delivery needed / `vishu` |
| `onam_pookalam_seal_back` | `webp` | Onam · card back | 256 × 384 / ≤40 KB | Bucket delivery needed / `onam` |
| `christmas_window_lantern_back` | `webp` | Christmas · card back | 256 × 384 / ≤40 KB | Bucket delivery needed / `christmas` |
| `royal_asta_forge_tag_charm` | `webp` | Asta · medal charm icon | 128 × 128 / ≤20 KB | Bucket delivery needed / `asta` |
| `royal_yuno_silver_vane_charm` | `webp` | Yuno · medal charm icon | 128 × 128 / ≤20 KB | Bucket delivery needed / `yuno` |
| `royal_noelle_pearl_drop_charm` | `webp` | Noelle · medal charm icon | 128 × 128 / ≤20 KB | Bucket delivery needed / `noelle` |
| `royal_langris_brass_aperture_charm` | `webp` | Langris · medal charm icon | 128 × 128 / ≤20 KB | Bucket delivery needed / `langris` |
| `royal_finral_open_gate_charm` | `webp` | Finral · medal charm icon | 128 × 128 / ≤20 KB | Bucket delivery needed / `finral` |
| `royal_mimosa_seed_locket_charm` | `webp` | Mimosa · medal charm icon | 128 × 128 / ≤20 KB | Bucket delivery needed / `mimosa` |
| `royal_referee_seal_back` | `webp` | Tier 10 · card back | 256 × 384 / ≤40 KB | Bucket delivery needed / `rewards` |
| `royal_final_bell_frame` | `webp` | Tier 30 · frame | 256 × 256 / ≤35 KB | Bucket delivery needed / `rewards` |


### Local media and preview

Open [the development preview](http://localhost:5173/?season-preview=royal-trials-v1) while Vite is running. It has the three openings, six character rigs with motion controls, seven 3D sets, four illustrated motion-comic clips, five portraits and a skin gallery. The active-season flow uses the published manifest and server chapter status. The preview reads every file from the season bucket through the API and does not submit attempts or grant progress.

The [local asset directory](../season-assets/royal-trials-v1/) contains 52 deliverables. Its 13 GLBs are stylized figurines and lightweight sets for staging, and its four 12-second videos use original illustrations, animated camera cuts and mana effects. The 35 WebPs cover the portraits, store and reward artwork, key art and four clip stills. The preview media stays outside the production public bundle. Voice recordings and release approval are separate production work.

Rebuild the procedural GLBs with `python scripts/generate-royal-models.py season-assets/royal-trials-v1`. [The media exporter](../scripts/generate-royal-media.py) takes Pillow and imageio-ffmpeg and accepts original image inputs as `asset-id=path`. It exports the clip plates, motion comics and flat cosmetic artwork within their size budgets. Once approved, upload rigs through the existing admin flow and record the resulting UUID against each production ID. Store and campaign images need the delivery support listed in the manifest.

#### Artwork prompts

Used the built-in imagegen tool for these ten illustrations.

- **royal-trials-key-art** — Use case: illustration-story. Original Black Clover fan-design illustration for DonkE Royal Knights Trials, royal-trials-key-art. Asta in an original red tournament training coat and Noelle in a pearlescent sea-glass jacket stand at the edges of a small plum card table in an invented royal lantern court. They look toward the empty high-backed chair at center. A missing wedge in the brass referee's seal rests on the tabletop. Warm brass light, smoky plum, touches of crimson and sea glass. Put the faces and seal within the middle 75% so it crops well on phones. Hand-drawn anime-inspired cel shading, precise editorial linework with textured environments and intentional negative space. Portrait 2:3 composition. No text, logos, official imagery, watermarks or copied frames.
- **yuno-night-art** — Use case: illustration-story. Original Black Clover fan-design illustration for DonkE Royal Knights Trials, yuno-night-art. Yuno, black-haired wind mage from Black Clover, in an original slate-blue field jacket and original uncluttered clothing, confronts chain mage Revchi in an invented stone bell yard above Hage. Yuno at lower left watches one slack chain curving around an unmounted bell near right center. Moonlit stair and gold windows, sparse snow-blue highlights. New staging, detailed portrait composition, mist and clear silhouettes. Hand-drawn anime-inspired cel shading, precise editorial linework with textured environments and intentional negative space. Portrait 2:3 composition. No text, logos, official imagery, watermarks or copied frames.
- **yuno-candidate-art** — Use case: illustration-story. Original Black Clover fan-design illustration for DonkE Royal Knights Trials, yuno-candidate-art. Yuno, black-haired wind mage from Black Clover, and proud rival Salim in an original high-collar bronze practice outfit, face off across a narrow qualifier lane in an invented royal capital training court. A folded paper vane hovers above a dark brass stud as the other studs spark. Morning sandstone, indigo shadows and emerald wind. Keep both faces within the central crop. Hand-drawn anime-inspired cel shading, precise editorial linework with textured environments and intentional negative space. Portrait 2:3 composition. No text, logos, official imagery, watermarks or copied frames.
- **yuno-place-art** — Use case: illustration-story. Original Black Clover fan-design illustration for DonkE Royal Knights Trials, yuno-place-art. Yuno, black-haired wind mage from Black Clover, faces tall bespectacled teammate Klaus and an unnamed practice knight among pivoting shutters in a high Golden Dawn practice room. An emerald ribbon of wind threads overhead through shutters, tipping back a steel practice rail. Original costumes and composition, jade walls with strong sunny gold stripes, city skyline far behind. Hand-drawn anime-inspired cel shading, precise editorial linework with textured environments and intentional negative space. Portrait 2:3 composition. No text, logos, official imagery, watermarks or copied frames.
- **yuno-dungeon-art** — Use case: illustration-story. Original Black Clover fan-design illustration for DonkE Royal Knights Trials, yuno-dungeon-art. Yuno, black-haired wind mage from Black Clover, on the high stone landing of an original border dungeon opposite the pink-haired crystal soldier Mars and the older smoke mage Lotus. A folded paper vane shows an updraft, sweeping haze out of a narrow second exit. Mineral pink pillars, emerald shadows, and one brilliant shaft of light. Original costumes and action staging. Hand-drawn anime-inspired cel shading, precise editorial linework with textured environments and intentional negative space. Portrait 2:3 composition. No text, logos, official imagery, watermarks or copied frames.
- **revchi** — Use case: stylized-concept. Generate a single square 1:1 anime-inspired character portrait for an original DonkE Black Clover fan-design game production. slender chain sorcerer Revchi from Black Clover, chin raised and face in a three-quarter turn, watchful half-smile, one metal chain link held below the cheek, tarnished bronze, grape-black and rust. Put head and shoulders within the central circular crop, with crisp eyelights and a colorful uncluttered backdrop. Original redesigned costume and pose. Sophisticated hand-drawn anime portrait line art, muted jewel colors and detailed cel shading. No written text, logos, emblems, borders, textures over the face, or copied imagery.
- **heath** — Use case: stylized-concept. Generate a single square 1:1 anime-inspired character portrait for an original DonkE Black Clover fan-design game production. ice sorcerer Heath from Black Clover, cool mature middle-aged face, straight composition, icy blue facet rising behind one shoulder, restrained frown, off-white, frost blue, and navy. Put head and shoulders within the central circular crop, with crisp eyelights and a colorful uncluttered backdrop. Original redesigned costume and pose. Sophisticated hand-drawn anime portrait line art, muted jewel colors and detailed cel shading. No written text, logos, emblems, borders, textures over the face, or copied imagery.
- **mars** — Use case: stylized-concept. Generate a single square 1:1 anime-inspired character portrait for an original DonkE Black Clover fan-design game production. young pink-haired crystal soldier Mars from Black Clover, guarded eyes toward camera with shoulders turned left, original standing mineral cloak collar with one cut-crystal closure, mauve, mineral pink, and slate. Put head and shoulders within the central circular crop, with crisp eyelights and a colorful uncluttered backdrop. Original redesigned costume and pose. Sophisticated hand-drawn anime portrait line art, muted jewel colors and detailed cel shading. No written text, logos, emblems, borders, textures over the face, or copied imagery.
- **lotus** — Use case: stylized-concept. Generate a single square 1:1 anime-inspired character portrait for an original DonkE Black Clover fan-design game production. older smoke mage Lotus from Black Clover, warm knowing smile, leaning from one side with a hand near the opposite sleeve, wavy brown-grey hair and subtle stubble, smoke lavender and cream. Put head and shoulders within the central circular crop, with crisp eyelights and a colorful uncluttered backdrop. Original redesigned costume and pose. Sophisticated hand-drawn anime portrait line art, muted jewel colors and detailed cel shading. No written text, logos, emblems, borders, textures over the face, or copied imagery.
- **salim** — Use case: stylized-concept. Generate a single square 1:1 anime-inspired character portrait for an original DonkE Black Clover fan-design game production. proud lightning mage Salim from Black Clover, slight chin tilt and self-assured smile, fingers holding an original bronze clasp near chest, citron lightning, deep ink, and warm brass. Put head and shoulders within the central circular crop, with crisp eyelights and a colorful uncluttered backdrop. Original redesigned costume and pose. Sophisticated hand-drawn anime portrait line art, muted jewel colors and detailed cel shading. No written text, logos, emblems, borders, textures over the face, or copied imagery.

## Chronicle through the Spade Kingdom

The playable chronicle runs from the capital siege through the Seabed Temple, Witches’ Forest, Royal Knights selection, Elf Reincarnation and the Spade Kingdom rescue. Its final duel is against Lucifero. The story uses original DonkE dialogue and scenes anchored in the Royal Palace confrontation, the Devil Union training, the raid, and the fight at Qlipoth. [VIZ volume 19](https://www.viz.com/manga-books/manga/black-clover-volume-19/product/6137), [VIZ volume 27](https://www.viz.com/manga-books/manga/black-clover-volume-27/product/6854), [VIZ volume 31](https://www.viz.com/manga-books/manga/black-clover-volume-31/product/7278), [VIZ volume 33](https://www.viz.com/manga-books/manga/black-clover-volume-33/product/7627).

Open **Story → Chronicle to the Spade Kingdom** in the app. Its 18 chapters use normal practice duels and unlock in order on the device. A signed-in player uses the same local chronicle save. The season-specific Royal Knights objectives stay in the active season flow. The development preview can read any chronicle opening. [Script](../src/features/story/content/saga.ts), [progress](../src/features/story/helpers/campaignProgress.ts).

### Character collections

| Character | Outfit | Original music | Emote treatment |
| --- | --- | --- | --- |
| Asta | Forgeguard, ember trim and offset forge sash | Embers at the Forge | Metal accents and a short diagonal cut |
| Yuno | Starweave Coat, a tall seam with silver light | Wind Above the Stars | Airy tones and a starburst around the seat |
| Noelle | Pearl-Tide Regalia, a sea-glass crescent | The Tide Holds | Rounded tones and concentric water rings |
| Yami | Midnight Captain, a plum wrap with copper piping | Last Lantern | Low offbeat notes and a dark ink stroke |

The Store shows five visual emotes per character and plays the original themes through the app’s music bus. Outfit previews use the current rig and the corresponding in-engine fabric treatment. The store offers and equipment still come from the account catalogue. The backend would need to register the new emotes and supply an owned-emote key supported by table messaging before they can be sold and sent online. Account-synced chronicle progression, scripted possession, and story-specific opponent mechanics would need server support. [Collection data](../src/domain/characterCollections.ts), [soundtracks](../src/shared/audio/characterThemes.ts), [wardrobe](../src/features/progress/components/CharacterWardrobe.tsx), [table emote validation](../../DonkE-Backend/app/modules/social/repositories/safety.py).

### Chronicle artwork prompts

Both WebPs use the built-in ImageGen tool and appear only in the campaign screen. The series likeness review applies to these assets.

- **Spade Kingdom** — Original wide 3:2 campaign chapter artwork for DonkE inspired by the Black Clover Spade Kingdom raid. Looking from a snowy mountain breach toward an invented cold slate fortress, Asta with pale spiked hair and Yuno with black windblown hair seen mostly as small side-lit silhouettes, in new winter campaign coats, on opposite sides of a rescue walkway. Blue-violet sky, gold resistance watch lamps, hair-fine stellar light and a restrained burgundy glow deep at the gate. The focus is the castle and lit route. Original staging and costume design, mature detailed anime-background illustration, restrained compositional hierarchy, no written text, logo, official artwork, blood or watermark.
- **Elf Reincarnation** — Original wide 3:2 DonkE campaign chapter artwork inspired by Black Clover Elf Reincarnation, new royal aqueduct and sealed records vault at violet dusk. On the far bridge a slender knight stands with a second, differently angled silhouette cast into the stone, one broken brass tournament seal in the foreground. Violet, ink black, pale brass light. Moody intricate anime environment painting, a clear foreground and believable scale. Invent set design and clothing, no text, logos, official designs, blood or watermark.

## E. Release checks and open questions

- **Content.** Verify the English and Japanese cue pairs with a native Japanese editor. Time the recorded reads against a three-minute match. Check that captions read comfortably at 360 px, including with large text. Check that every player can advance or skip story dialogue without playing audio or video.
- **Gameplay.** Play each chapter’s deterministic deal with its proposed route. Verify the win and loss copy against observed results, including escape without meeting the route objective. Use a retry line such as “You escaped. Try again to clear the trial objective.” Test the possession switch across reload, replay and play with reduced motion.
- **Store and rendering.** Preview each card skin in an overlapped hand, each frame around a seat portrait and each emote with no audio. Validate prices, ownership, eligibility, UTC festival boundaries and the absence of any card-reading or gameplay advantage. Check return-to-store behavior after a completed purchase.
- **Media.** Check approved rights for every named character and squad cue, verify each export against the manifest, and test slow networking and absent or withdrawn media on a mid-range Android phone. Keep chapter controls responsive while assets load.

### Open questions for the team

1. Which character and squad rights are cleared for free and paid distribution, and who signs off on each performance and likeness?
2. Which UTC date should open the season, and should the two extra challenges ship at launch after the progression playtest?
3. Who owns the release work for per-chapter routes, retail bundles, card-skin rendering, emote registration, and signed chapter and store assets?
4. Should The Borrowed Seats appear immediately after Asta’s dungeon clear, or wait until the season closes for a coordinated campaign release?
5. Who will approve the Japanese captions and cast the original performances?
