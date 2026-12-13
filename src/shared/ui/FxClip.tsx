import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '../helpers/asset';
import { FADE_MS, POSTER_HOLD_MS, fxPlayback, holdMs, shouldPreloadOverlays, type BgName, type FxMode, type FxName, type OverlayName } from '../helpers/fxMode';
import { mediaWatchdog, watchdogHandlers } from '../helpers/mediaWatchdog';
import type { Connection } from '../helpers/network';
import './fx-clip.css';

type Environment = { reducedMotion: boolean; connection?: Connection; canPlayWebm: boolean; userAgent: string; touchPoints: number };

function readEnvironment(): Environment {
  const nav = navigator as Navigator & { connection?: Connection };
  return {
    reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    connection: nav.connection,
    canPlayWebm: document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '',
    userAgent: navigator.userAgent,
    touchPoints: navigator.maxTouchPoints ?? 0,
  };
}

const preloaded = new Set<string>();

/**
 * Warms the cache with the overlay clips a table will need. Runs only on a
 * good link with motion allowed. Each file is requested once. (A
 * `<link rel=preload as=video>` is not supported by browsers, so this is a
 * plain low-priority fetch; the service worker stores the answer.)
 */
export function preloadOverlays(names: readonly OverlayName[] = ['vettu-burst-v2', 'escape-glow-v2']) {
  if (typeof document === 'undefined') return;
  const env = readEnvironment();
  if (!shouldPreloadOverlays(env.connection, env.reducedMotion)) return;
  for (const name of names) {
    const href = asset(`/videos/fx/${name}.webm`);
    if (preloaded.has(href)) continue;
    preloaded.add(href);
    void fetch(href, { priority: 'low' } as RequestInit).then(response => response.arrayBuffer()).catch(() => preloaded.delete(href));
  }
}

/**
 * A pre-rendered clip from public/videos/fx. An overlay plays once above the
 * table and calls `onDone` after it fades out. A loop plays muted behind its
 * `.fx-host`. The poster is shown instead when the clip cannot or should not
 * play. Callers key this by `name`, so a new clip starts from scratch.
 */
export function FxClip({ name, mode, onDone, className = '' }: {
  name: FxName | BgName; mode: FxMode; onDone?: () => void; className?: string;
}) {
  const [env] = useState(readEnvironment);
  const [failed, setFailed] = useState(false);
  const [ended, setEnded] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dog] = useState(() => mediaWatchdog(() => setFailed(true)));
  const videoRef = useRef<HTMLVideoElement>(null);
  const handleEnded = useCallback(() => setEnded(true), []);
  const doneRef = useRef(onDone);
  useEffect(() => { doneRef.current = onDone; });
  const playback = fxPlayback({ mode, ...env, failed });
  const folder = name.startsWith('bg-') ? 'bg' : 'fx';
  const src = asset(`/videos/${folder}/${name}.webm`);
  const poster = asset(`/videos/${folder}/${name}.webp`);

  // A stalled or missing file is abandoned for the poster.
  useEffect(() => {
    if (playback !== 'video') return;
    dog.arm();
    return () => dog.disarm();
  }, [playback, dog]);

  useEffect(() => {
    if (playback !== 'video') return;
    // Autoplay can be refused; the poster then takes over.
    const started = videoRef.current?.play?.();
    started?.catch?.(() => setFailed(true));
  }, [playback]);

  // An overlay holds its last frame (or its poster) and then fades.
  const finishing = mode === 'overlay' && (ended || playback === 'poster');
  useEffect(() => {
    if (!finishing) return;
    const timer = window.setTimeout(() => setLeaving(true), ended ? holdMs(name) : POSTER_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [finishing, ended, name]);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => doneRef.current?.(), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  const classes = `fx-clip ${mode === 'overlay' ? 'fx-overlay' : 'fx-loop'} ${className}`.trim();
  const leavingAttr = leaving ? 'true' : undefined;

  if (playback === 'poster') {
    return <div className={classes} data-leaving={leavingAttr} aria-hidden="true">
      <img className={`fx-media fx-poster ${mode === 'loop' ? 'fx-loop' : ''}`.trim()} src={poster} alt="" decoding="async" draggable={false} onError={event => { event.currentTarget.style.display = 'none'; }} />
    </div>;
  }

  return <div className={classes} data-leaving={leavingAttr} aria-hidden="true">
    <video ref={videoRef} className="fx-media" src={src} poster={poster}
      autoPlay muted playsInline preload="auto" loop={mode === 'loop'}
      onEnded={mode === 'overlay' ? handleEnded : undefined}
      {...watchdogHandlers(dog)} />
  </div>;
}

/**
 * The single overlay slot for a table. A clip that arrives while another is
 * showing is dropped, so overlays never stack. Preloads the table's overlays
 * when the table mounts.
 */
export function useFxOverlay() {
  const [active, setActive] = useState<{ name: OverlayName; id: number }>();
  const nextId = useRef(0);
  useEffect(() => { preloadOverlays(); }, []);
  const play = useCallback((name: OverlayName) => {
    setActive(current => current ?? { name, id: ++nextId.current });
  }, []);
  const done = useCallback(() => setActive(undefined), []);
  return { active, play, done };
}
