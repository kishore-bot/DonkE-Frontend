# Gameplay, UI and voice: research and roadmap

This review takes a competitive player's view of DonkE, compared with popular mobile card and party games. It lists what each game does well that suits DonkE, what has been built, and what comes next.

## What to take from other games

| Game | What it does well | For DonkE |
| --- | --- | --- |
| Marvel Snap | Three-minute matches, one-tap plays, one big "snap" moment | Make the strike (vettu) the big moment: a slash sound, a heavy vibration, an announcer line, and a shake. **Built.** |
| Balatro | "Juice": small wobbles, counting numbers, satisfying sound on every action | Springy card lift, a sound on every play, and placements counting in on the result screen. **Built.** |
| Hearthstone, Legends of Runeterra | The board state reads at a glance | Suit-void chips, a pulse on seats about to escape, and higher contrast on the led suit. **Built.** Turn-order ring: roadmap. |
| UNO! Mobile, Ludo King | WhatsApp invites, one-tap rematch, auto-play when you are away | Fair handling of away players. **Built.** One-tap rematch and a shareable result card: roadmap. |
| Clash Royale | An emote wheel, quick chat, muting each player | The live table already has emotes and chat. An emote wheel on long press: roadmap. |
| Teen Patti and Rummy apps | Hand sorting, a limited hint, big result moments | Sorting and hints exist. The donkey stamp marks the loser. A three-hint cap: roadmap. |
| Among Us, Fall Guys | Lobbies stay lively while players wait | Bots are named and counted. Seats that fill with an animation: roadmap. |

## Gameplay

1. **Tempo.** Players choose a move speed of 1×, 1.5×, or 2× in Sound & feel. Skip still jumps to the end of the playback. *Built.*
2. **Information.** After a strike, the cutter's seat shows the suit it could not follow. Strong players track this in their head, and the chips teach it to everyone else. *Built.* A setting to hide the chips in ranked play is on the roadmap.
3. **Hints.** The engine's best-move hint already exists. Capping it at three per match and adding a "key mistake" note after the match are on the roadmap.
4. **Fair AFK handling.** When a player's turn times out while they are disconnected, as with a locked phone, the server plays the move for them. During a 180 s grace window, those timeouts don't count toward a bot taking the seat. *Built (backend).*
5. **Screen lock.** Practice, story, and campaign tables resume after the tab is discarded. Live tables reconnect as soon as the page is shown and resend a pending move. *Built.*
6. **Roadmap modes.**
   - A daily seeded challenge: one deal for everyone, with a leaderboard. The engine already supports seeds.
   - Turbo, with a short clock and a small deck.
   - 2v2 teams.
7. **Roadmap progression.** An animated XP bar, win streaks, and a bonus for the first win of the day.

## UI

- Primary actions stay in the bottom 40% of the screen on phones, where the thumb reaches.
- Card counts are large on each seat, with a red pulse at one or two cards. *Built.*
- The donkey stamp is the game's signature moment. *Built.*
- One **Sound & feel** panel holds effects, music, announcer, vibration, volume, and speed. *Built.*
- Roadmap: a clock ring around your portrait that shakes for the last 5 s, and a ⋯ menu that holds Rules, Events, and Leave.

## Voice and TTS

- **Live TTS during play is ruled out.** Each line would take 0.3–1.5 s and cost money.
- **Pre-rendered announcer pack.** *Built.*
  - 15 original lines: match start, your turn, strike, pickup, last card, escapes, 10 seconds left, win, donkey, all safe, and rematch.
  - Rendered once with Gemini TTS (the Puck voice, energetic announcer style) by the backend's `scripts/generate_announcer.py`.
  - Stored as Opus files of about 12 KB each.
  - Lines that repeat are throttled, and the music ducks under the voice.
- **Roadmap.**
  - Two or three lines per character, on strike and on escape.
  - Coach answers read aloud through the existing TTS endpoint, cached by a hash of the text.
  - A "read the table" mode with the browser's `speechSynthesis`, for accessibility.

## Audio direction

The mood is heroic grimoire magic, with all-original audio:

- Synthesized effects: card swish, anti-magic slash for a strike, pickup thud, and an escape sparkle.
- A generative D-minor score that intensifies as the match tightens.

The anime's music and effects are copyrighted, so none are used. Licensed tracks can be added through [musicTracks.ts](../src/shared/audio/musicTracks.ts).
