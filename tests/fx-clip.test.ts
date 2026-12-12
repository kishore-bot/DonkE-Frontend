import { expect, test } from 'bun:test';
import { backdropFor, fxPlayback, holdMs, isWebKitSafari, shouldPreloadOverlays, type FxFacts } from '../src/shared/helpers/fxMode';

const chrome = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36';
const safari = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';
const iosChrome = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/125.0 Mobile/15E148 Safari/604.1';
const ipadDesktop = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';

const base: FxFacts = { mode: 'overlay', reducedMotion: false, canPlayWebm: true, userAgent: chrome, touchPoints: 0 };
const fx = (facts: Partial<FxFacts>) => fxPlayback({ ...base, ...facts });

test('a capable Chrome plays overlays and loops as video', () => {
  expect(fx({})).toBe('video');
  expect(fx({ mode: 'loop' })).toBe('video');
});

test('reduced motion shows the poster for overlays and loops alike', () => {
  expect(fx({ reducedMotion: true })).toBe('poster');
  expect(fx({ mode: 'loop', reducedMotion: true })).toBe('poster');
});

test('save-data and 2G or 3G links show the poster', () => {
  expect(fx({ connection: { saveData: true } })).toBe('poster');
  expect(fx({ mode: 'loop', connection: { effectiveType: '2g' } })).toBe('poster');
  expect(fx({ connection: { effectiveType: '3g' } })).toBe('poster');
  expect(fx({ connection: { effectiveType: '4g' } })).toBe('video');
});

test('a browser that cannot play VP9 WebM shows the poster for loops too', () => {
  expect(fx({ canPlayWebm: false, mode: 'loop' })).toBe('poster');
});

test('Safari overlays show the poster because WebM alpha does not decode there', () => {
  expect(fx({ userAgent: safari })).toBe('poster');
  expect(fx({ userAgent: iosChrome })).toBe('poster');
  expect(fx({ userAgent: ipadDesktop, touchPoints: 5 })).toBe('poster');
  // Opaque loops are not affected by the WebKit overlay rule.
  expect(fx({ userAgent: safari, mode: 'loop' })).toBe('video');
});

test('a failed or stalled element shows the poster', () => {
  expect(fx({ failed: true })).toBe('poster');
});

test('WebKit detection tells Safari apart from Chromium-based browsers', () => {
  expect(isWebKitSafari(safari)).toBe(true);
  expect(isWebKitSafari(chrome)).toBe(false);
  expect(isWebKitSafari('Mozilla/5.0 (Linux; Android 14) Chrome/125 Mobile Safari/537.36')).toBe(false);
  expect(isWebKitSafari('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/125 Safari/537.36 Edg/125.0')).toBe(false);
});

test('overlays are preloaded only on a good link with motion allowed', () => {
  expect(shouldPreloadOverlays(undefined, false)).toBe(true);
  expect(shouldPreloadOverlays({ effectiveType: '4g' }, false)).toBe(true);
  expect(shouldPreloadOverlays({ saveData: true }, false)).toBe(false);
  expect(shouldPreloadOverlays({ effectiveType: '2g' }, false)).toBe(false);
  expect(shouldPreloadOverlays(undefined, true)).toBe(false);
});

test('the held frames of the Donkey and the crown stay before the fade', () => {
  expect(holdMs('donkey-reveal')).toBe(600);
  expect(holdMs('finals-crown')).toBe(600);
  expect(holdMs('vettu-burst')).toBe(0);
});

test('the backdrop follows the led suit and falls back to spades', () => {
  expect(backdropFor('Spades')).toBe('backdrop-spade');
  expect(backdropFor('Hearts')).toBe('backdrop-heart');
  expect(backdropFor('Diamonds')).toBe('backdrop-diamond');
  expect(backdropFor('Clubs')).toBe('backdrop-club');
  expect(backdropFor(undefined)).toBe('backdrop-spade');
});
