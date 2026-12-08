import { useSyncExternalStore } from 'react';

/**
 * Installed-app support: the service worker, the browser's install prompt and
 * full screen. Each is offered only where the browser supports it.
 */

type InstallPrompt = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

let deferred: InstallPrompt | undefined;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** Runs once at startup, before React, so an early install prompt is not missed. */
export function startApp() {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); // Offer our own button instead of the browser's banner.
    deferred = event as InstallPrompt;
    notify();
  });
  window.addEventListener('appinstalled', () => { deferred = undefined; notify(); });
  document.addEventListener('fullscreenchange', notify);
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js').catch(() => { /* the site works without it */ });
    }, { once: true });
  }
}

/** True when opened from the home screen or app list, not in a browser tab. */
export function installed() {
  return window.matchMedia?.('(display-mode: standalone)').matches
    || window.matchMedia?.('(display-mode: fullscreen)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export async function install() {
  const prompt = deferred;
  if (!prompt) return;
  deferred = undefined;
  notify();
  await prompt.prompt().catch(() => {});
}

const fullscreenSupported = () => Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);

/** Full screen hides the browser bars; it must start from a tap. */
export async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch { /* refused: the page keeps working in the window */ }
}

type AppState = { canInstall: boolean; canFullscreen: boolean; fullscreen: boolean };
let cached: AppState = { canInstall: false, canFullscreen: false, fullscreen: false };
function snapshot(): AppState {
  const next = {
    canInstall: Boolean(deferred),
    // Installed apps already run without browser bars.
    canFullscreen: fullscreenSupported() && !installed(),
    fullscreen: Boolean(document.fullscreenElement),
  };
  if (next.canInstall !== cached.canInstall || next.canFullscreen !== cached.canFullscreen || next.fullscreen !== cached.fullscreen) cached = next;
  return cached;
}

export function useAppShell() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** Fades the boot splash in index.html once the first screen has painted. */
export function hideSplash() {
  const splash = document.getElementById('boot');
  if (!splash) return;
  const shown = performance.now();
  // Never a one-frame flash: the splash stays at least briefly, then fades.
  const wait = Math.max(0, 450 - shown);
  window.setTimeout(() => requestAnimationFrame(() => {
    splash.dataset.done = 'true';
    window.setTimeout(() => splash.remove(), 400);
  }), wait);
}
