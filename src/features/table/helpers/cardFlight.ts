/**
 * A card flies from your hand to the table (the FLIP technique): the hand
 * remembers where the card was when it was played, and the card that appears
 * in the trick starts there and springs to its own place. Only transform
 * moves, so it runs on the compositor. Nothing is stored beyond one pending
 * flight, and it expires, so a card played with no animation to follow never
 * flies late.
 */
type Flight = { key: string; box: DOMRect; at: number };

const EXPIRES_MS = 4000;
let pending: Flight | undefined;

/** Remember where `key` is in the hand, just before it is played. */
export function launchCard(root: ParentNode | null | undefined, key: string) {
  const face = root && [...root.querySelectorAll<HTMLElement>('[aria-label]')].find(element => element.getAttribute('aria-label') === key);
  const box = face?.getBoundingClientRect();
  pending = box && box.width > 0 ? { key, box, at: performance.now() } : undefined;
}

/** Called when the card for `key` appears in the trick. */
export function landCard(element: HTMLElement | null, key: string) {
  const flight = pending;
  if (!element || !flight || flight.key !== key) return;
  pending = undefined;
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
