import { isLightConnection, type Connection } from './network';

/** The pre-rendered clips in public/videos/fx. Each has a .webm and a .webp poster. */
export const FX_NAMES = [
  'vettu-burst', 'escape-glow', 'donkey-reveal', 'finals-crown', 'grimoire-idle',
  'backdrop-spade', 'backdrop-heart', 'backdrop-diamond', 'backdrop-club',
] as const;
export type FxName = (typeof FX_NAMES)[number];

/** Transparent clips played once above the table. The others are opaque loops. */
export const OVERLAY_NAMES = ['vettu-burst', 'escape-glow', 'donkey-reveal', 'finals-crown'] as const;
export type OverlayName = (typeof OVERLAY_NAMES)[number];
export type FxMode = 'overlay' | 'loop';
export type FxPlayback = 'video' | 'poster';

/** These clips end on a held frame, so they stay for this long before fading. */
const HELD: ReadonlySet<string> = new Set(['donkey-reveal', 'finals-crown']);
export const HOLD_MS = 600;
export const FADE_MS = 200;
/** How long a poster stands in for an overlay before it fades. */
export const POSTER_HOLD_MS = 900;

export const holdMs = (name: FxName) => (HELD.has(name) ? HOLD_MS : 0);

/** The backdrop clip for a led suit. Unknown or missing suits use spades. */
export function backdropFor(suit?: string): FxName {
  switch (suit) {
    case 'Hearts': return 'backdrop-heart';
    case 'Diamonds': return 'backdrop-diamond';
    case 'Clubs': return 'backdrop-club';
    default: return 'backdrop-spade';
  }
}

/** Safari (and every iOS browser, which uses WebKit) cannot decode WebM alpha. */
export function isWebKitSafari(ua: string, touchPoints = 0): boolean {
  if (/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return /iPhone|iPad|iPod/.test(ua);
  if (/iPhone|iPad|iPod/.test(ua)) return true;
  // iPadOS 13+ reports a desktop Mac user agent with touch points.
  if (/Macintosh/.test(ua) && touchPoints > 1) return true;
  return /Safari/.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua);
}

export type FxFacts = {
  mode: FxMode;
  reducedMotion: boolean;
  connection?: Connection;
  /** `video.canPlayType('video/webm; codecs="vp9"')` returned a non-empty answer. */
  canPlayWebm: boolean;
  userAgent: string;
  touchPoints?: number;
  /** Set once the element has errored or stalled. */
  failed?: boolean;
};

/**
 * Chooses between the clip and its poster. The poster is used when motion is
 * reduced, the link is light, WebM cannot play, the clip is an overlay on a
 * WebKit browser, or the element has already failed. Pure: callers read the
 * browser and pass the facts in.
 */
export function fxPlayback(facts: FxFacts): FxPlayback {
  if (facts.reducedMotion || facts.failed) return 'poster';
  if (isLightConnection(facts.connection)) return 'poster';
  if (!facts.canPlayWebm) return 'poster';
  if (facts.mode === 'overlay' && isWebKitSafari(facts.userAgent, facts.touchPoints)) return 'poster';
  return 'video';
}

/** Overlays are fetched ahead only on a good link with motion allowed. */
export function shouldPreloadOverlays(connection: Connection | undefined, reducedMotion: boolean): boolean {
  return !reducedMotion && !isLightConnection(connection);
}

/** The backdrop only plays on tablets and desktops; phones get the poster. */
export const BACKDROP_MIN_WIDTH = 768;
