# DonkE app shell

`src/main.tsx` mounts `ApprovedApp.jsx`. The layout comes from the supplied DonkE design and uses browser controls, CSS, theme definitions, and NeoGlass components.

The shell holds navigation and the in-memory player session across the main screens. Feature modules own the practice flow, sample replay, online lobby and live table, story, coach, progression, friends, and profile. The online client uses the backend's single-use browser ticket to open a WebSocket.

Theme artwork fills the home hero frame. The 3D preview renders the theme GLB inside that frame. The same scene code drives roster previews and story emotes. [High-level design](../../../docs/HLD.md) · [Low-level design](../../../docs/LLD.md)
