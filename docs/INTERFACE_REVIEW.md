# DonKE interface review

| Component | Finding | Design change |
| --- | --- | --- |
| App frame | The narrow portrait frame leaves unused space on tablets and desktops. Its decorative border makes the site look embedded. | Use the full phone viewport. Give primary sections an adaptive layout on wider screens. |
| Main navigation | Large serif labels, a bright central ornament and gold outlines compete with page content. | Use a compact glass dock with labeled icons on phones and a left sidebar with the same destinations on wider screens. Use a directional highlight and a shallow selected surface. |
| Header and profile | The portrait, name and duplicate label occupy too much of the compact header. | Pair a compact wordmark with a glass profile control. Keep the username legible and expose a clear accessible name. |
| Progress masthead | The large centered mural and crest delay the information the player came for. | Put the title to the left and keep castle art in a shallow, offset panel. |
| Overview, Rewards and Store | The gold gradient reads like a primary action. | Add a recessed switcher with a raised selected segment and equal-width touch areas. |
| Wallet and season cards | Equal gold outlines flatten the hierarchy. | Use matte materials, tabular values and small inset icon tiles. Show depth with light along the top edge and shadow below. |
| Achievements | Completed and in-progress rows read alike. | Group rows in one panel with quiet dividers, a check for unlocked items and a meter beside each in-progress count. |
| Scroll and accessibility | The dock overlays the final row and the bright scrollbar dominates the right edge. | Reserve enough bottom space to scroll the final row above the dock. Use safe-area insets, visible keyboard focus and a quieter scrollbar. Provide solid surfaces with reduced transparency and preserve the reduced-motion setting. |

The material treatment follows Apple's guidance to separate navigation from content and adapt tabs to a sidebar when there is room. The DonKE icons and castle artwork carry the game's visual identity. [Apple materials](https://developer.apple.com/design/human-interface-guidelines/materials) · [Adopting Liquid Glass](https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass)

## Whole-app review · December 2, 2026

| Screen or component | Review | Applied treatment |
| --- | --- | --- |
| Shared shell and dialogs | Secondary screens still used heavier framing and uneven control styles. | Share the glass and matte materials across headers, back controls, sheets and scroll regions. |
| Play | The glow on every tile made each action feel equally prominent. | Keep the illustrated covers, use edge lighting for depth, and reserve the strongest treatment for the primary path. |
| Campaign and chapter dialogue | Gold rings competed with chapter status and the live story scene. | Use matte hero selection and inset chapter rows, translucent media controls, and a softly framed scene. |
| Practice setup | Seat choices, difficulty and Start looked equally prominent. | Give selection a raised surface and Start the strongest action color. |
| Lobby, sign-in and account setup | Mode choices, room entry and player details needed a common hierarchy. | Use one matte grouping treatment and shared controls for menus and room actions. |
| Live, practice and story match table | Header, tools, clock and hand dock used several different materials. | Put glass on the control chrome and keep the battlefield, event log and cards readable. Preserve visible turn feedback and scrolling access to the hand. |
| Replay and challenge links | Transport, history and challenge details had different surface treatments. | Use an inset playback strip, clear current-step treatment, and grouped challenge information. |
| Practice, campaign and online results | Seasonal results used a separate card and button system. | Use the shared heading, outcome treatment and action hierarchy for results. |
| Progress | The redesigned segmented control and achievements already establish a good rhythm. | Keep the hierarchy and share its matte, inset and raised materials with the other screens. |
| Coach, Friends and Profile | Conversations, parties and account information needed more consistent grouping. | Use readable content panels, restrained dividers, inset forms and state accents. |
| Rules, voice, chat and other overlays | Strong shadows and borders competed with underlying content. | Apply one dialog depth treatment, with solid fallbacks and visible keyboard focus. |

The web layout uses the app's typography and DonKE artwork. Touch controls follow Apple's game guidance on placement, feedback and clear play areas. [Apple design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles/) · [Make your game great with touch](https://developer.apple.com/videos/play/wwdc2026/358/)
