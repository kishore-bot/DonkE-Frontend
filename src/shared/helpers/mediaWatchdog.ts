/** How long a video may sit without data before the player gives up on it. */
export const MEDIA_STALL_MS = 10_000;

type Timers = { setTimeout: typeof setTimeout; clearTimeout: typeof clearTimeout };

/**
 * Watches a <video> or <audio> element that might never start. `arm` starts a
 * countdown; `disarm` stops it. When it runs out, `fail` is called once.
 * Wire `loadstart`, `waiting` and `stalled` to `arm`, and `canplay`,
 * `playing` and `emptied` to `disarm`. An element error calls `fail` at once.
 */
export function mediaWatchdog(fail: () => void, ms = MEDIA_STALL_MS, timers: Timers = globalThis) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let failed = false;
  const disarm = () => { if (timer !== undefined) timers.clearTimeout(timer); timer = undefined; };
  const trip = () => { disarm(); if (!failed) { failed = true; fail(); } };
  return {
    arm() { if (!failed && timer === undefined) timer = timers.setTimeout(trip, ms); },
    disarm,
    fail: trip,
    /** Starts over, for a new source. */
    reset() { disarm(); failed = false; },
  };
}

/** The element handlers that drive a watchdog, ready to spread onto a <video>. */
export function watchdogHandlers(dog: ReturnType<typeof mediaWatchdog>) {
  return {
    onLoadStart: dog.arm, onWaiting: dog.arm, onStalled: dog.arm,
    onCanPlay: dog.disarm, onPlaying: dog.disarm, onEmptied: dog.disarm, onError: dog.fail,
  };
}
