# Frontend technology notes for 2026

Reviewed 24 November 2026 against the official React, TypeScript, and Vite documentation and the DonkE frontend lockfile. Check the official release notes again before adopting a version-dependent API or changing dependencies.

## Project baseline

| Tool | Locked version | 2026 reference |
| --- | --- | --- |
| React and React DOM | 19.3.1 | React publishes the 19.3 documentation. Keep React and React DOM aligned. [React versions](https://react.dev/versions) |
| TypeScript | 5.9.3 | TypeScript 6.0 bridges the transition to the native 7.0 compiler. Review configuration defaults and tooling that consumes the compiler API before moving. [TypeScript 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/) · [TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) |
| Vite and its React plugin | 7.3.8 and 5.2.0 | Vite 8 uses Rolldown and Oxc. Its default browser targets changed. The published support table includes Vite 7.3 backports. [Vite migration](https://vite.dev/guide/migration.html) · [Vite support policy](https://vite.dev/releases) |

Use the locked versions for feature work. Treat toolchain upgrades as a separate change and verify plugin and React Three Fiber compatibility, mobile browser targets, the production bundle, and the dev HTTP/WSS proxy. This review does not change dependencies.

## React

- **Render derived data.** Calculate legal-card highlighting and the visible replay trick from current data. Put play, retry, hint, and theme interactions in their event handlers. Reserve effects for external systems such as the socket, timers, browser speech, storage, or media listeners. Clean up each subscription and timer. [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- **Keep sessions above the views that change.** The shell holds the practice hook while features mount and unmount. Keep render state in React. Use refs for transport handles, timers, and cursors that do not directly drive UI. Avoid writing refs while rendering regular components. [Referencing values with refs](https://react.dev/learn/referencing-values-with-refs)
- **Use effect events when the lifecycle and callback data differ.** Consider `useEffectEvent` when a socket or other subscription needs the latest render values without restarting the connection. Use it from the effect or callbacks the effect starts. Keep actual connection inputs such as game ID and credentials as dependencies. [useEffectEvent](https://react.dev/reference/react/useEffectEvent)
- **Load expensive scenes on demand.** Declare `lazy` at module scope and use a local Suspense fallback. Preserve accessible HTML controls and the reduced-motion path outside the WebGL scene. [lazy](https://react.dev/reference/react/lazy)

## TypeScript

- **Keep the browser app strict.** The current project uses `moduleResolution: Bundler` and `noEmit`. TypeScript checks the code and Vite emits the bundle. Use `import type` for types. Keep domain models free of React and transport dependencies. If the browser and Node configuration grow apart, give each environment an appropriate tsconfig. [Choosing compiler options](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html)
- **Narrow protocol data at the boundary.** Use discriminated unions for socket frames and match states when the contract supplies a tag. Incoming JSON is runtime data, so a cast or generic return type alone offers no runtime validation. When changing a REST or WebSocket adapter, validate the fields it consumes and keep error handling at that boundary. [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

## Vite

- **Run an explicit type check.** Keep the project build's TypeScript check alongside the Vite production build. Vite transpilation alone does not type-check the app. Use the Bun lockfile with `bun install --frozen-lockfile`. [Vite TypeScript support](https://vite.dev/guide/features.html#typescript)
- **Keep frontend configuration public.** Any `VITE_*` value can end up in the browser bundle. The Google web client ID belongs there. Auth secrets, API keys, and player tokens belong outside build-time frontend configuration. [Env variables and modes](https://vite.dev/guide/env-and-mode.html)
- **Verify real deployment behavior.** Check the browser URL, static model and replay paths, API forwarding, and WebSocket upgrade after a production build. The development proxy is part of Vite's dev server. Configure equivalent forwarding on the deployed host. Account for Vite's base path if serving the frontend from a subdirectory. [Building for production](https://vite.dev/guide/build.html) · [Static deployment](https://vite.dev/guide/static-deploy.html)

## Applying this to DonkE

- Keep the feature-first layout in the [HLD](HLD.md) and [LLD](LLD.md). Start subsequent work at the relevant feature and keep the backend read-only.
- Replay playback owns its stop transition in the timer callback. It derives the displayed trick during render.
- Practice move construction narrows the selected card before creating a new command. A pending retry still sends the stored command unchanged.
- Validate the REST and WebSocket fields each flow uses. The online adapter acquires a one-use browser ticket from the backend before opening the match socket.
- Finish a frontend slice with `bun run build` and a browser smoke test of the affected flow where available. Verify on a physical target phone for rendering and audio changes.

## Runtime and rendering

- Bun installs locked dependencies, runs tests, and invokes the Vite scripts with Node.js on PATH. The frontend uses `bun.lock`, migrated from the npm resolution and verified with a frozen install and the existing type-check plus Vite build. Bun affects development and build tooling. The mobile browser executes the deployed assets. [Bun with Vite](https://bun.com/guides/ecosystem/vite) · [Bun lockfiles](https://bun.com/docs/pm/lockfile)
- DonkE already uses Rust on the backend for rules and bot computation. Three.js drives the browser's WebGL rendering. The match table now requests frames while cards are moving and stops requesting them after the trick settles. The animated home hero has a continuous idle loop. [React Three Fiber performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- Profile card-to-paint latency, animation frame times, and scene load on a physical phone before considering Rust/Wasm in the frontend. Wasm is a candidate for a measured CPU-heavy task such as offline simulation. It still relies on browser APIs for display. [WebAssembly concepts](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts)
