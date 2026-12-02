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
