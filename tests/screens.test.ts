import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import type { Root } from 'react-dom/client';
import type { SceneIdentity } from '../src/features/story/types';
import { character, fakeBackend, me } from './support/backend';
import { click, closeBrowser, openBrowser, see, type, visit, waitFor } from './support/browser';

let createRoot: typeof import('react-dom/client').createRoot;
let App: typeof import('../src/app/App').default;
let root: Root;
let problems: string[] = [];
const realFetch = globalThis.fetch;
const console_ = { error: console.error, warn: console.warn };

beforeAll(async () => {
  openBrowser();
  // Imported after the DOM exists: React checks for it when it loads.
  ({ createRoot } = await import('react-dom/client'));
  ({ default: App } = await import('../src/app/App'));
});
afterAll(async () => {
  globalThis.fetch = realFetch;
  await closeBrowser();
});

beforeEach(() => {
  problems = [];
  // React reports mistakes such as duplicate keys here; every test requires none.
  console.error = console.warn = (...args: unknown[]) => { problems.push(args.map(String).join(' ')); };
});
afterEach(() => {
  root?.unmount();
  Object.assign(console, console_);
  expect(problems).toEqual([]);
});

function open({ path = '/', signedIn = false, overrides = [] as [RegExp, unknown][] } = {}) {
  const backend = fakeBackend(overrides);
  visit(path);
  localStorage.clear();
  if (signedIn) localStorage.setItem('donke.session', JSON.stringify({ access_token: 'a', refresh_token: 'r', player: me }));
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById('root')!);
  root.render(createElement(App));
  return backend;
}

describe('guest', () => {
  test('plays a practice match from setup to result', async () => {
    const backend = open();
    await see('Welcome notice');
    await click('Play vs bots');
    await click('5 Seats');
    await click('Hard');
    await click('Start practice');
    await see('Open with the Ace of spades');
    expect(backend.called('POST /practice {"seats":5,"level":"hard"}')).toBe(true);
    await click('Hint');
    await click('Play card');
    await click('View result');
    await see('You escaped');
    await click('Home');
    await see('Play vs bots');
  });

  test('replays the bundled sample match without the backend', async () => {
    open();
    await click('Watch a sample match');
    await see('A replay from the DonkE rules engine.');
    await click('Next');
    await see('Event 2 of');
    await click('Strike');
    await see('picked up');
  });

  test('is asked to sign in on player tabs and can switch the table theme', async () => {
    open();
    await click('Coach');
    await see('Rules Coach');
    await see('Sign in to use this feature.');
    await click('Profile');
    await click('Monsoon Night');
    await waitFor(() => localStorage.getItem('donke-approved-theme') === 'monsoon_night', 'saved theme');
  });

  test('opens the lobby with the code from an invite link', async () => {
    open({ path: '/join/Ab3_-x9Z' });
    await see('Online sign-in needs a Google client ID for this site.');
  });
});

describe('signed-in player', () => {
  test('keeps the session across a reload and signs out', async () => {
    const backend = open({ signedIn: true });
    await click('Profile');
    await see('Tester');
    await click('Sign out');
    await waitFor(() => localStorage.getItem('donke.session') === null, 'signed out');
    expect(backend.called('POST /auth/logout')).toBe(true);
  });

  test('plays a story duel, calls a Strike and reviews the result', async () => {
    const backend = open({ signedIn: true });
    await see('Season One');
    await click('Play story duel');
    await see('STORY DUEL');
    (await waitFor(() => document.querySelector<HTMLInputElement>('.strike-call input'), 'strike call')).click();
    await click('Ace of Spades');
    await click('Play card');
    await see('First clear · +6 coins · +5 season points');
    expect(backend.called('"call_strike":true')).toBe(true);
    await click('Share this duel');
    await waitFor(() => document.querySelector<HTMLInputElement>('input[readonly]')?.value.includes('?challenge=abc'), 'challenge link');
    await click('Review the rival’s move');
    await see('Because it was safe.');
  });

  test('asks the coach, claims a season reward and accepts a friend', async () => {
    const backend = open({ signedIn: true });
    await click('Coach');
    await type('input', 'What is a Strike?');
    await click('Ask Coach');
    await see('A Strike sends the pile.');
    await click('Progress');
    await see('Balance: 100 coins');
    await click('Claim');
    await waitFor(() => backend.called('POST /seasons/season/tiers/1/claim'), 'claim');
    await click('Friends');
    await click('Accept');
    await waitFor(() => backend.called('PUT /friends/'), 'accept');
  });

  test('creates a private room, reads its chat and leaves', async () => {
    const backend = open({ signedIn: true });
    await click('Enter lobby');
    await click('Create private room');
    await see('2 of 4 seats filled');
    await click('Ready');
    await click('Open room chat');
    await see('hello table');
    await click('Leave room');
    await see('Find ranked match');
    expect(backend.called('POST /rooms/r1/leave')).toBe(true);
  });

  test('plays a card in a live match over the ticketed socket and leaves', async () => {
    const backend = open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Enter lobby');
    await see('Live match');
    expect(backend.called('WS /api/v1/games/g9/ws donke.v1,ticket.t')).toBe(true);
    await click('Ace of Spades');
    await click('Play card');
    await waitFor(() => backend.called('"action":"play_card"'), 'move sent');
    await click('Back to lobby');
    await see('Match room');
    expect(backend.called('"action":"leave"')).toBe(true);
  });
});

describe('character dialogue', () => {
  test('never shows the previous character’s line after the character changes', async () => {
    let release = () => {};
    const held = new Promise<void>(resolve => { release = resolve; });
    fakeBackend([
      [/\/c1\/strike$/, { caption: 'Asha strikes.' }],
      [/\/c2\/strike$/, async () => { await held; return { caption: 'Biju strikes.' }; }],
    ]);
    const { SceneCue } = await import('../src/features/story/components/SceneCue');
    document.body.innerHTML = '<div id="root"></div>';
    root = createRoot(document.getElementById('root')!);
    const show = (id: string) => {
      const attempt = { pack_key: 'pack', character: { ...character, id } } as SceneIdentity;
      root.render(createElement(SceneCue, { attempt, scene: 'strike' }));
    };

    show('c1');
    await see('Asha strikes.');
    show('c2');
    // The new cue is still loading: the old line must already be gone.
    await waitFor(() => !document.body.textContent?.includes('Asha strikes.'), 'old line removed', 500);
    expect(document.body.textContent).not.toContain('Biju strikes.');
    release();
    await see('Biju strikes.');
  });
});
