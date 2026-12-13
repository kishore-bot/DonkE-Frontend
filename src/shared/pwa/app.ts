import { useSyncExternalStore } from 'react';
import { asset } from '../helpers/asset';
import { lightNetwork } from '../helpers/network';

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
  watchIconSheet();
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(asset('service-worker.js'), { scope: import.meta.env.BASE_URL })
        .then(registration => {
          // Ask the worker to store the rest of the app once the page is idle and the link is not slow.
          if (!lightNetwork()) idleThen(() => void navigator.serviceWorker.ready.then(ready => ready.active?.postMessage({ type: 'warm' })));
          // A tab left open picks up a deploy when it comes back to the front.
          document.addEventListener('visibilitychange', () => { if (!document.hidden) void registration.update().catch(() => {}); });
        })
        .catch(() => { /* the site works without it */ });
    }, { once: true });
  }
}

function idleThen(work: () => void) {
  const idle = (window as Partial<Window>).requestIdleCallback;
  if (idle) idle.call(window, work, { timeout: 5000 });
  else window.setTimeout(work, 3000);
}

/**
 * Icons are one image. If it cannot load (a dropped connection, a blocked
 * request) the page says so on <html> and the style sheet draws a plain mark
 * in each icon's place, instead of leaving gaps. The preload in index.html has
 * usually fetched it already, so this costs no extra download.
 */
function watchIconSheet() {
  const sheet = new Image();
  sheet.onerror = () => { document.documentElement.dataset.icons = 'missing'; };
  sheet.onload = () => { delete document.documentElement.dataset.icons; };
  sheet.src = asset('art/clover-icons.webp');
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
  // Never a one-frame flash: the splash stays at least briefly (counted from the start of the page load), then fades.
  const wait = Math.max(0, splashHold() - shown);
  const fade = () => requestAnimationFrame(() => {
    splash.dataset.done = 'true';
    window.setTimeout(() => splash.remove(), 400);
  });
  window.setTimeout(() => {
    // The app's styles load beside the script (see build/styles.ts): never show the app before they apply.
    const sheet = document.querySelector<HTMLLinkElement>('link[rel=stylesheet][media=print]:not([href*="/fonts/"])');
    if (!sheet) return fade();
    sheet.addEventListener('load', fade, { once: true });
    sheet.addEventListener('error', fade, { once: true });
  }, wait);
}

/** The least time the boot splash stays up, from the start of the page load. */
export const SPLASH_MIN_MS = 250;
/** On opening the app (the first load of a browser session) the splash plays in full. */
export const SPLASH_OPEN_MS = 2000;

function splashHold() {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return SPLASH_MIN_MS;
    if (sessionStorage.getItem('donke:splash')) return SPLASH_MIN_MS;
    sessionStorage.setItem('donke:splash', '1');
    return SPLASH_OPEN_MS;
  } catch {
    return SPLASH_MIN_MS;
  }
}
