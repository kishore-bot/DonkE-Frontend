/**
 * The decisions behind dragging a card to the table. They are pure so they can
 * be tested without a browser: the component only measures and moves.
 */
export type Box = { left: number; top: number; right: number; bottom: number };
export type Point = { x: number; y: number; t: number };

/** Slack around the felt, so a card released at its edge still counts. */
export const DROP_SLACK = 36;
/** Upward speed (px per ms) that turns a release into a flick. */
export const FLICK_SPEED = 0.45;
/** A flick must also have travelled this far up, in px. */
export const FLICK_DISTANCE = 40;
/** Movement before a press becomes a drag, in px. */
const START_DISTANCE = 10;

export function overTable(point: { x: number; y: number }, table: Box | undefined, slack = DROP_SLACK) {
  return Boolean(table && point.x >= table.left - slack && point.x <= table.right + slack
    && point.y >= table.top - slack && point.y <= table.bottom + slack);
}

/** Upward speed over the last ~100 ms of the gesture, in px per ms. Positive is up. */
export function upwardSpeed(trail: readonly Point[]) {
  const last = trail.at(-1);
  if (!last) return 0;
  const from = trail.find(point => last.t - point.t <= 100) ?? last;
  const span = last.t - from.t;
  return span > 0 ? (from.y - last.y) / span : 0;
}

/** Whether releasing here plays the card: over the table, or a quick flick upward. */
export function playsOnRelease({ end, start, trail, table }: {
  end: { x: number; y: number }; start: { x: number; y: number }; trail: readonly Point[]; table?: Box;
}) {
  if (overTable(end, table)) return true;
  return start.y - end.y >= FLICK_DISTANCE && upwardSpeed(trail) >= FLICK_SPEED;
}

/**
 * When a press turns into a drag. A mouse drags in any direction. A finger
 * drags once it moves mostly upward, so sideways strokes still scroll the hand;
 * where the hand does not scroll, any direction counts.
 */
export function startsDrag({ dx, dy, pointer, scrolls }: { dx: number; dy: number; pointer: string; scrolls: boolean }) {
  const far = Math.hypot(dx, dy);
  if (far < START_DISTANCE) return false;
  if (pointer === 'mouse' || pointer === 'pen' || !scrolls) return true;
  return -dy > START_DISTANCE && -dy > Math.abs(dx);
}

/** Tilt in degrees from how far the card has moved sideways, capped so it never tumbles. */
export const tiltFor = (dx: number) => Math.max(-14, Math.min(14, dx * 0.08));
