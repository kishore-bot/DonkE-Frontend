import type { MusicScene } from './music';

type Runtime = typeof import('./runtime');

/**
 * Sound is not needed to paint the first screen, so its code (the mixer,
 * synthesised music, effects and announcer, a separate chunk) loads once the
 * browser is idle, or at the first touch, whichever comes first.
 */
let runtime: Runtime | undefined;
let loading: Promise<void> | undefined;
let scene: MusicScene = 'home';
let gestured = false;
let stop: (() => void) | undefined;
let stopDialogs: (() => void) | undefined;

function load() {
  loading ??= import('./runtime').then(module => {
    runtime = module;
    stop = module.installAudio();
    module.preloadAnnouncer();
    module.preloadSamples('ui');
    stopDialogs = module.watchDialogs();
    module.setMusicScene(scene);
    // The browser keeps the first touch's permission to play, so resume now if it already happened.
    if (gestured) module.unlockAudio();
  }).catch(() => { loading = undefined; });
  return loading;
}

/** Called once at startup. Returns a function that undoes it. */
export function startAudio() {
  const touch = () => { gestured = true; void load(); };
  window.addEventListener('pointerdown', touch, { capture: true, once: true });
  window.addEventListener('keydown', touch, { capture: true, once: true });
  const idle = (window as Partial<Window>).requestIdleCallback;
  const handle = idle ? idle.call(window, () => void load(), { timeout: 2000 }) : window.setTimeout(() => void load(), 1500);
  return () => {
    window.removeEventListener('pointerdown', touch, { capture: true });
    window.removeEventListener('keydown', touch, { capture: true });
    if (idle) window.cancelIdleCallback?.(handle); else window.clearTimeout(handle);
    stop?.();
    stopDialogs?.();
  };
}

/** Which music plays. Applied as soon as the audio code is in. */
export function setScene(next: MusicScene) {
  scene = next;
  runtime?.setMusicScene(next);
}

/** The tap and change sounds. Silent until the audio code has loaded. */
export function controlSound(event: Event, kind: 'click' | 'change') {
  runtime?.playControlSound(event, kind);
}
