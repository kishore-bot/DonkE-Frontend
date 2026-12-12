import { expect, test } from 'bun:test';
import { overTable, playsOnRelease, startsDrag, tiltFor, upwardSpeed } from '../src/features/table/helpers/dragPlay';

const table = { left: 20, top: 100, right: 340, bottom: 300 };

test('a card released over the table, with a little slack, is played', () => {
  expect(overTable({ x: 180, y: 200 }, table)).toBe(true);
  expect(overTable({ x: 10, y: 320 }, table)).toBe(true);
  expect(overTable({ x: 180, y: 500 }, table)).toBe(false);
  expect(overTable({ x: 180, y: 200 }, undefined)).toBe(false);
});

test('a quick flick up plays the card even short of the table', () => {
  const trail = [{ x: 100, y: 600, t: 0 }, { x: 100, y: 540, t: 80 }, { x: 100, y: 480, t: 120 }];
  expect(upwardSpeed(trail)).toBeGreaterThan(0.45);
  expect(playsOnRelease({ end: { x: 100, y: 480 }, start: { x: 100, y: 600 }, trail, table })).toBe(true);
});

test('a slow drag that stops short of the table springs back', () => {
  const trail = [{ x: 100, y: 600, t: 0 }, { x: 100, y: 560, t: 400 }, { x: 100, y: 520, t: 800 }];
  expect(playsOnRelease({ end: { x: 100, y: 520 }, start: { x: 100, y: 600 }, trail, table })).toBe(false);
});

test('a finger drags only when it moves mostly upward, unless the hand does not scroll', () => {
  expect(startsDrag({ dx: 4, dy: -20, pointer: 'touch', scrolls: true })).toBe(true);
  expect(startsDrag({ dx: 30, dy: -12, pointer: 'touch', scrolls: true })).toBe(false); // a sideways scroll
  expect(startsDrag({ dx: -30, dy: 2, pointer: 'touch', scrolls: false })).toBe(true);
  expect(startsDrag({ dx: 3, dy: 3, pointer: 'mouse', scrolls: true })).toBe(false); // not far enough yet
  expect(startsDrag({ dx: 30, dy: 10, pointer: 'mouse', scrolls: true })).toBe(true);
});

test('the tilt follows the sideways move and is capped', () => {
  expect(tiltFor(0)).toBe(0);
  expect(tiltFor(100)).toBe(8);
  expect(tiltFor(900)).toBe(14);
  expect(tiltFor(-900)).toBe(-14);
});
