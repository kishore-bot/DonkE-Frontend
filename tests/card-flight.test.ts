import { afterEach, beforeEach, expect, test } from 'bun:test';
import { landCard, launchCard } from '../src/features/table/helpers/cardFlight';

const realStyle = (globalThis as { getComputedStyle?: unknown }).getComputedStyle;
let durationToken = '570ms';

beforeEach(() => {
  durationToken = '570ms';
  (globalThis as { getComputedStyle?: unknown }).getComputedStyle = () => ({
    getPropertyValue: (name: string) => name.endsWith('-duration') ? durationToken : 'linear(0, 1)',
  });
});
afterEach(() => {
  (globalThis as { getComputedStyle?: unknown }).getComputedStyle = realStyle;
});

const rect = (left: number, top: number, width: number) => ({ left, top, width, height: width * 1.4 }) as DOMRect;

/** The hand: one element per card, labelled the way the real buttons are. */
function hand(key: string, box: DOMRect) {
  const card = { getAttribute: (name: string) => name === 'aria-label' ? key : null, getBoundingClientRect: () => box };
  return { querySelectorAll: () => [card] } as unknown as ParentNode;
}

/** The card that appears in the trick, recording what it is asked to animate. */
function target(box = rect(300, 100, 60)) {
  const calls: { frames: Keyframe[]; options: KeyframeAnimationOptions }[] = [];
  const listeners = new Map<string, () => void>();
  const element = {
    dataset: {} as Record<string, string>,
    getBoundingClientRect: () => box,
    animate(frames: Keyframe[], options: KeyframeAnimationOptions) {
      calls.push({ frames, options });
      return { addEventListener: (type: string, listener: () => void) => { listeners.set(type, listener); } };
    },
  };
  return { element: element as unknown as HTMLElement, calls, listeners, data: element.dataset };
}

test('a played card springs from its place in the hand to its place on the table', () => {
  launchCard(hand('Ace of Spades', rect(20, 500, 70)), 'Ace of Spades');
  const trick = target(rect(300, 100, 60));
  landCard(trick.element, 'Ace of Spades');
  expect(trick.calls).toHaveLength(1);
  const [from, to] = trick.calls[0]!.frames;
  // Centre of the hand card minus centre of the table card, and the size ratio.
  expect(from!.transform).toBe(`translate(${20 + 35 - 330}px, ${500 + 49 - (100 + 42)}px) scale(${70 / 60})`);
  expect(to!.transform).toBe('none');
  expect(trick.calls[0]!.options.duration).toBe(570);
  expect(trick.calls[0]!.options.easing).toBe('linear(0, 1)');
  expect(trick.data.flying).toBe('');
  trick.listeners.get('finish')!();
  expect(trick.data.flying).toBeUndefined();
});

test('a flight is used once, and only for the card that was played', () => {
  launchCard(hand('Two of Clubs', rect(0, 400, 60)), 'Two of Clubs');
  const other = target();
  landCard(other.element, 'Nine of Hearts');
  expect(other.calls).toHaveLength(0);
  const played = target();
  landCard(played.element, 'Two of Clubs');
  expect(played.calls).toHaveLength(1);
  const again = target();
  landCard(again.element, 'Two of Clubs');
  expect(again.calls).toHaveLength(0);
});

test('an old flight does nothing, so a late card never flies', () => {
  launchCard(hand('King of Hearts', rect(0, 400, 60)), 'King of Hearts');
  const realNow = performance.now.bind(performance);
  performance.now = () => realNow() + 5000;
  try {
    const late = target();
    landCard(late.element, 'King of Hearts');
    expect(late.calls).toHaveLength(0);
  } finally {
    performance.now = realNow;
  }
});

test('reduced motion (a zero duration) lands the card at once', () => {
  durationToken = '0ms';
  launchCard(hand('Queen of Diamonds', rect(0, 400, 60)), 'Queen of Diamonds');
  const trick = target();
  landCard(trick.element, 'Queen of Diamonds');
  expect(trick.calls).toHaveLength(0);
  expect(trick.data.flying).toBeUndefined();
});

test('a card missing from the hand starts no flight', () => {
  launchCard(hand('Three of Clubs', rect(0, 0, 0)), 'Three of Clubs');
  const trick = target();
  landCard(trick.element, 'Three of Clubs');
  expect(trick.calls).toHaveLength(0);
});
