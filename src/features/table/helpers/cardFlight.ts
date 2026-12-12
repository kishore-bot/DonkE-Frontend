/**
 * A card flies from your hand to the table (the FLIP technique): the hand
 * remembers where the card was when it was played, and the card that appears
 * in the trick starts there and springs to its own place. Only transform
 * moves, so it runs on the compositor. Nothing is stored beyond one pending
 * flight, and it expires, so a card played with no animation to follow never
 * flies late.
 */
type Flight = { key: string; box: DOMRect; at: number; ghost?: HTMLElement };

const EXPIRES_MS = 4000;
let pending: Flight | undefined;

/** Remember where `key` is in the hand, just before it is played. */
export function launchCard(root: ParentNode | null | undefined, key: string) {
  // A card dragged to the table has just recorded where it was let go: keep that.
  if (pending?.ghost && pending.key === key && performance.now() - pending.at < 500) return;
  const face = root && [...root.querySelectorAll<HTMLElement>('[aria-label]')].find(element => element.getAttribute('aria-label') === key);
  const box = face?.getBoundingClientRect();
  pending = box && box.width > 0 ? { key, box, at: performance.now() } : undefined;
}

/**
 * Start a flight from where a dragged card was let go. The `ghost` (the copy
 * that followed the finger) stays on the table until the real card lands, or
 * fades after the flight expires, so the card never blinks out in between.
 */
export function launchFrom(key: string, box: DOMRect, ghost?: HTMLElement) {
  pending?.ghost?.remove();
  pending = { key, box, at: performance.now(), ghost };
  if (ghost) window.setTimeout(() => {
    if (!ghost.isConnected) return;
    const fade = ghost.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' });
    if (fade) fade.addEventListener('finish', () => ghost.remove()); else ghost.remove();
  }, EXPIRES_MS - 1500);
}

/** Called when the card for `key` appears in the trick. */
export function landCard(element: HTMLElement | null, key: string) {
  const flight = pending;
  if (!element || !flight || flight.key !== key) return;
  pending = undefined;
  flight.ghost?.remove();
  if (performance.now() - flight.at > EXPIRES_MS) return;
  const style = getComputedStyle(element);
  const duration = parseFloat(style.getPropertyValue('--md-spring-default-spatial-duration'));
  if (!(duration > 0) || typeof element.animate !== 'function') return;
  const to = element.getBoundingClientRect();
  if (to.width === 0) return;
  const dx = flight.box.left + flight.box.width / 2 - (to.left + to.width / 2);
  const dy = flight.box.top + flight.box.height / 2 - (to.top + to.height / 2);
  const scale = flight.box.width / to.width;
  element.dataset.flying = '';
  // The impact flash and dust wait for the card to arrive.
  element.style?.setProperty('--impact-delay', Math.round(duration * 0.8) + 'ms');
  const frames = [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 1 }, { transform: 'none', opacity: 1 }];
  const spring = style.getPropertyValue('--md-spring-default-spatial').trim();
  let run: Animation;
  try {
    run = element.animate(frames, { duration, easing: spring || 'ease-out' });
  } catch {
    run = element.animate(frames, { duration, easing: 'cubic-bezier(.2, .9, .3, 1.1)' });
  }
  const done = () => { delete element.dataset.flying; };
  run.addEventListener('finish', done);
  run.addEventListener('cancel', done);
}
