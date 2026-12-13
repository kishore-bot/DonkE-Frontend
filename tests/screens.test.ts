import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import type { Root } from 'react-dom/client';
import { blackCloverChapters } from '../src/features/story/content/blackClover';
import type { SceneIdentity } from '../src/features/story/types';
import { character, fakeBackend, me } from './support/backend';
import { click, closeBrowser, openBrowser, see, type, visit, waitFor } from './support/browser';
import { fakeVoiceDevices } from './support/voice';

let createRoot: typeof import('react-dom/client').createRoot;
let App: typeof import('../src/app/App').default;
let root: Root;
let problems: string[] = [];

/** A card is played by dragging it, or with Enter or a second press on the picked card, as a screen reader does. */
async function playPicked() {
  (await waitFor(() => document.querySelector<HTMLElement>('.swipe-card [aria-pressed=true]'), 'the picked card')).click();
}
const realFetch = globalThis.fetch;
const console_ = { error: console.error, warn: console.warn };

beforeAll(async () => {
  openBrowser();
  Object.defineProperty(window, 'google', { configurable: true, value: { accounts: { id: {
    initialize() {},
    renderButton() {},
  } } } });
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

function open({ path = '/', signedIn = false, overrides = [] as [RegExp, unknown][], preparing = false, guide = false, tab = {} as Record<string, string> } = {}) {
  const backend = fakeBackend(overrides, preparing);
  visit(path);
  localStorage.clear();
  sessionStorage.clear();
  // Most tests start past the first-visit tour; its own tests ask for it.
  if (!guide) localStorage.setItem('donke.guide.home', '1');
  if (signedIn) localStorage.setItem('donke.session', JSON.stringify({ access_token: 'a', refresh_token: 'r', player: me }));
  // What this tab kept before it was discarded (sessionStorage survives the reload).
  for (const [key, value] of Object.entries(tab)) sessionStorage.setItem(key, value);
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById('root')!);
  root.render(createElement(App));
  return backend;
}

test('restored account collects once and can retry a temporarily unavailable reward', async () => {
  let attempts = 0;
  const backend = open({ signedIn: true, overrides: [[/^POST \/store\/daily-login$/, () => {
    if (++attempts === 1) return new Response(null, { status: 503 });
    return { reward_coins: 10, credited: false, balance: 100,
      server_time: '2026-12-07T12:00:00Z', resets_at: '2026-12-08T00:00:00Z' };
  }]] });
  await see('Daily login coins could not be confirmed');
  await click('Retry daily login');
  await waitFor(() => attempts === 2 && !document.body.textContent?.includes('could not be confirmed'), 'retried claim');
  // Already credited today: no popup, and the home screen stays quiet.
  expect(document.querySelector('dialog.daily-reward')).toBeNull();
  window.dispatchEvent(new window.Event('focus'));
  await click('Progress');
  await see('10 coins collected today');
  await see('100 coins');
  expect(backend.calls.filter(call => call === 'POST /store/daily-login')).toHaveLength(2);
});

test('the first claim of the day opens the reward popup once, and Collect closes it', async () => {
  const backend = open({ signedIn: true, overrides: [[/^POST \/store\/daily-login$/, { reward_coins: 25, credited: true,
    balance: 125, server_time: '2026-12-07T18:30:00Z', resets_at: '2026-12-08T00:00:00Z' }]] });
  await see('+25 coins');
  expect(document.querySelector('dialog.daily-reward')?.textContent).toContain('Balance 125 coins');
  await see('Next reward in 5h 30m');
  await click('Collect');
  await waitFor(() => !document.querySelector('dialog.daily-reward'), 'popup closed');
  window.dispatchEvent(new window.Event('focus'));
  expect(document.querySelector('dialog.daily-reward')).toBeNull();
  expect(backend.calls.filter(call => call === 'POST /store/daily-login')).toHaveLength(1);
});

describe('guest', () => {
  test('opens a published Royal Knights trial with its fixed route', async () => {
    const backend = open({ overrides: [
      [/^GET \/seasons\/active\/manifest$/, {
        season_id: 'season', pack_key: 'royal-trials-v1',
        starts_at: '2020-01-01T00:00:00Z', ends_at: '2999-01-01T00:00:00Z',
        pack: { anime_id: 'royal-knights-trials', title: 'Royal Knights Trials', description: 'A trial of trust.',
          cast: [character], routes: ['storm', 'reef', 'seal'] },
      }],
      [/\/story\/chapters$/, [
        { chapter_id: 'trial', act: 1, title: 'Room at the Table', opens_at: '2020-01-01T00:00:00Z',
          requires: null, coins: 20, points: 40, status: 'ready' },
        { chapter_id: 'rival', act: 2, title: 'Half a Step Apart', opens_at: '2999-01-01T00:00:00Z',
          requires: 'trial', coins: 20, points: 35, status: 'scheduled' },
      ]],
    ] });
    await click('Enter story mode');
    await click('Season challenges and rewards');
    await see('Trials scorecard');
    expect(document.querySelector('.trials-scorecard')?.textContent).toContain('Opens');
    await click('Open Room at the Table');
    await see('A clerk sets out two chairs.');
    expect(backend.called('POST /story/attempts')).toBe(false);
    await click('Skip story');
    await waitFor(() => backend.called('"chapter_id":"trial","route":"storm"'), 'trial route sent');
  });

  test('plays a practice match from setup to result', async () => {
    const backend = open();
    await see('Welcome notice');
    expect(backend.called('POST /store/daily-login')).toBe(false);
    await click('Play vs bots');
    await click('5 Seats');
    await click('Hard');
    await click('Start practice');
    await see('Open with the Ace of spades');
    expect(backend.called('POST /practice {"seats":5,"level":"hard"}')).toBe(true);
    await click('Hint');
    await playPicked();
    // The moves are shown one at a time before the result is offered.
    await see('You played Ace of Spades');
    await see('Your move');
    expect(document.querySelector('.arena-dock')?.textContent).not.toContain('View result');
    await click('Skip');
    await click('View result');
    await see('You escaped');
    await click('Home');
    await see('Play vs bots');
  });

  test('sorts the hand during a match and plays a card by dragging it onto the table', async () => {
    const backend = open();
    await click('Play vs bots');
    await click('Start practice');
    await see('Drag a card onto the table to play it');
    const hand = () => [...document.querySelectorAll('.swipe-card button')].map(card => card.getAttribute('aria-label'));
    expect(hand()).toEqual(['Ace of Spades', 'Two of Hearts']);
    await click('Low to high');
    await waitFor(() => hand()[0] === 'Two of Hearts', 'hand sorted low to high');

    const card = document.querySelector('[aria-label="Ace of Spades"]')!.closest('.swipe-card')!;
    const touch = (type: string, y: number) => card.dispatchEvent(new window.PointerEvent(type,
      { bubbles: true, pointerId: 1, clientX: 100, clientY: y }) as unknown as Event);
    // The felt sits at y 100 to 300 on this fake screen.
    document.querySelector("[data-drop-zone]")!.getBoundingClientRect = () => ({ left: 0, top: 100, right: 400, bottom: 300, width: 400, height: 200, x: 0, y: 100 }) as DOMRect;
    touch("pointerdown", 600);
    touch("pointermove", 580);
    touch("pointerup", 580); // let go over the hand: springs back
    expect(backend.called("POST /practice/p1/plays")).toBe(false);
    touch("pointerdown", 600);
    touch("pointermove", 400);
    touch("pointermove", 200);
    touch("pointerup", 200); // let go over the table
    await waitFor(() => backend.called("POST /practice/p1/plays {\"card\":{\"suit\":\"Spades\",\"rank\":\"Ace\"}"), "dragged card");
  });

  test('replays the bundled sample match without the backend', async () => {
    open();
    await click('Watch a sample match');
    await see('A replay from the DonKE rules engine.');
    await click('Next');
    await see('Event 2 of');
    await click('Strike');
    await see('picked up');
  });

  test('tells the story, plays a chapter and unlocks the next one', async () => {
    const backend = open();
    const locked = () => [...document.querySelectorAll<HTMLButtonElement>('.chapter-row')].map(row => row.disabled);
    await click('Enter story mode');
    await see('Pick Asta or Yuno');
    await click('Asta');
    await see('Asta’s story · 0 of 4 cleared');
    expect(locked()).toEqual([false, true, true, true]);

    await click('The Grimoire and the Chains');
    await see('Grimoire day in Hage');
    await click('Next');
    await see('A four-leaf grimoire will fetch a fortune');
    expect(backend.called('POST /practice')).toBe(false); // the story comes before the fight
    await click('Skip story');
    await see('Revchi');
    expect(backend.called('POST /practice {"seats":2,"level":"easy"}')).toBe(true);
    await click('Hint');
    await playPicked();
    await click('Skip');
    await click('View result');
    await see('Chapter cleared');
    await see('My chains');

    await click('Next chapter');
    await see('this year’s entrance exam');
    await click('Chapters');
    await see('1 of 4 cleared');
    expect(locked()).toEqual([false, false, true, true]);
  });

  test('opens the other arc after a final clear and preserves previously started chapters', async () => {
    open();
    const { beginDuel, clearedCount, heroById } = await import('../src/features/story/helpers/campaignProgress');
    localStorage.setItem('donke.campaign.hero', 'asta');
    localStorage.setItem('donke.campaign.cleared.asta', '3');
    expect(beginDuel({ heroId: 'yuno', chapterId: 'night' })).toBeUndefined();
    await click('Enter story mode');
    await see('Finish Asta’s arc to unlock');
    await click('The Dungeon');
    await click('Skip story');
    await click('Hint');
    await playPicked();
    await click('Skip');
    await click('View result');
    await click('Switch to Yuno');
    await see('The Night in Hage');
    expect(clearedCount(heroById('asta')!)).toBe(4);
    expect(beginDuel({ heroId: 'yuno', chapterId: 'dungeon' })).toBeUndefined();
    expect(beginDuel({ heroId: 'yuno', chapterId: 'night' })?.hero.name).toBe('Yuno');
  });

  test('is asked to sign in on player tabs and can switch the table theme', async () => {
    open();
    await click('Coach');
    await see('Rules Coach');
    await see('Ask about the rules and see your match insights.');
    await click('Profile');
    await click('Monsoon Night');
    await waitFor(() => localStorage.getItem('donke-approved-theme') === 'monsoon_night', 'saved theme');
  });

  test('classifies control feedback and saves sound, music, vibration and speed in Profile', async () => {
    const { touchCueFor } = await import('../src/shared/audio/touchSound');
    open();
    const fixture = document.createElement('div');
    fixture.innerHTML = `
      <button><span>Plain</span></button>
      <button aria-pressed="false">Choice</button>
      <button data-touch-sound="confirm">Confirm</button>
      <button data-touch-sound="card">Pick card</button>
      <button data-touch-sound="play-card">Play card</button>
      <button data-touch-sound="off">Media</button>
      <button disabled>Disabled</button>
      <label><input type="checkbox">Checkbox</label>
      <input type="range">
      <form><button>Submit</button></form>
    `;
    const [plain, choice, confirm, card, play, media, disabled, checkbox, slider, submit] =
      fixture.querySelectorAll('button, input');
    expect(touchCueFor(plain!.firstElementChild, 'click')).toBe('tap');
    expect(touchCueFor(choice!, 'click')).toBe('select');
    expect(touchCueFor(confirm!, 'click')).toBe('confirm');
    expect(touchCueFor(card!, 'click')).toBe('card');
    expect(touchCueFor(play!, 'click')).toBe('play-card');
    expect(touchCueFor(media!, 'click')).toBeUndefined();
    expect(touchCueFor(disabled!, 'click')).toBeUndefined();
    expect(touchCueFor(checkbox!, 'click')).toBeUndefined();
    expect(touchCueFor(checkbox!, 'change')).toBe('select');
    expect(touchCueFor(slider!, 'change')).toBeUndefined();
    expect(touchCueFor(submit!, 'click')).toBe('confirm');
    await click('Profile');
    await see('Sound & feel');
    const toggle = (name: string) => [...document.querySelectorAll<HTMLInputElement>('[role="switch"]')]
      .find(input => input.closest('label')?.textContent?.includes(name))!;
    expect(toggle('Sound effects').checked).toBe(true);
    expect(toggle('Music').checked).toBe(true);
    toggle('Music').click();
    await waitFor(() => JSON.parse(localStorage.getItem('donke.feel') ?? '{}').music === false, 'music off saved');
    await click('2×');
    await waitFor(() => JSON.parse(localStorage.getItem('donke.feel') ?? '{}').speed === 2, 'speed saved');
    const { feel } = await import('../src/shared/feedback/preferences');
    expect(feel()).toMatchObject({ music: false, speed: 2, effects: true });
  });

  test('vibrates for control feedback on its own setting, separate from reduced motion', async () => {
    const pulses: unknown[] = [];
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (pattern: unknown) => { pulses.push(pattern); return true; } });
    const { haptic } = await import('../src/shared/feedback/haptics');
    const { setFeel } = await import('../src/shared/feedback/preferences');
    open();
    haptic('strike');
    expect(pulses).toEqual([[28, 36, 70]]);
    setFeel({ haptics: false });
    haptic('strike');
    expect(pulses).toHaveLength(1);
    Reflect.deleteProperty(navigator, 'vibrate');
    setFeel({ haptics: true });
    expect(() => haptic('tap')).not.toThrow();
  });

  test('remembers the chosen hero and shows that hero’s chapters', async () => {
    open();
    await click('Enter story mode');
    await click('Yuno');
    await see('The Night in Hage');
    await click('Play');
    await click('Enter story mode');
    await see('Yuno’s story');
    expect(document.querySelector('[aria-label="Yuno"]')?.getAttribute('aria-pressed')).toBe('true');
    await click('Asta');
    await see('The Grimoire and the Chains');
  });

  test('opens the lobby with the code from an invite link', async () => {
    open({ path: '/join/Ab3_-x9Z' });
    await waitFor(() => document.querySelector('h1')?.textContent === 'Play online', 'online sign-in screen');
  });
});

// The story map of a black-clover season: the first chapter ready, the rest of act 1 locked, later acts scheduled.
const cloverManifest = (ends_at = '2999-01-01T00:00:00Z') => ({
  season_id: 'season', pack_key: 'black-clover-s1', starts_at: '2020-01-01T00:00:00Z', ends_at,
  pack: { anime_id: 'black-clover', title: 'Road to Wizard King', description: 'The whole story.',
    cast: [character], routes: ['storm', 'reef', 'seal'] },
});
const cloverChapters = (firstCleared: boolean) => [...blackCloverChapters.keys()].map((id, index) => {
  const act = index < 8 ? 1 : index < 14 ? 2 : 3;
  return {
    chapter_id: id, act, title: id === 'trial' ? 'The Grimoire and the Chains' : 'Chapter ' + (index + 1),
    rival: 'Rival ' + (index + 1), route: 'reef', requires: index ? [...blackCloverChapters.keys()][index - 1]! : null,
    opens_at: act === 1 ? '2020-01-01T00:00:00Z' : '2999-01-01T00:00:00Z', coins: 15, points: 10,
    status: firstCleared && index === 0 ? 'cleared' : act > 1 ? 'scheduled'
      : index === (firstCleared ? 1 : 0) ? 'ready' : 'prerequisite',
  };
});

describe('black-clover season', () => {
  test('shows one map of 26 chapters with only the current act open', async () => {
    const backend = open({ overrides: [
      [/^GET \/seasons\/active\/manifest$/, cloverManifest()],
      [/\/story\/chapters$/, cloverChapters(false)],
    ] });
    await click('Enter story mode');
    await see('0 of 26 chapters cleared');
    const acts = [...document.querySelectorAll<HTMLDetailsElement>('.story-map details')];
    expect(acts.map(act => act.open)).toEqual([true, false, false]);
    expect(document.querySelectorAll('.story-map li')).toHaveLength(26);
    expect(document.querySelectorAll('.story-map li button')).toHaveLength(1);
    expect(acts[0]!.textContent).toContain('vs Rival 1');
    expect(acts[0]!.textContent).toContain('Reef route');
    expect(acts[0]!.textContent).toContain('15 coins · 10 points');
    expect(acts[0]!.textContent).toContain('Clear The Grimoire and the Chains');
    expect(acts[1]!.querySelector('summary')?.textContent).toContain('Opens');
    expect(document.querySelector('.hero-select')).toBeNull();
    expect(document.querySelector('.campaign-chronicle')).toBeNull();
    // The season panel keeps its characters but starts no duel of its own.
    await click('Season challenges and rewards');
    await see('The whole story.');
    expect(document.body.textContent).not.toContain('Play story duel');
    expect(document.body.textContent).not.toContain('Story route');
    expect(backend.called('POST /story/attempts')).toBe(false);
  });

  test('tells the chapter, plays the server duel and offers the next one once the clear is recorded', async () => {
    let cleared = false;
    // Unmet at the deal; the server reports it met with the final play.
    const objective = { route: 'reef', count: 0, target: 1, met: false };
    const met = { ...objective, count: 1, met: true };
    const hand = { version: 0, turn: 0, hand: [{ suit: 'Spades', rank: 'Ace' }], legal_moves: [{ suit: 'Spades', rank: 'Ace' }],
      card_counts: [1, 1], escape_order: [], table: [], outcome: null };
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/seasons\/active\/manifest$/, cloverManifest()],
      [/\/story\/chapters$/, () => cloverChapters(cleared)],
      [/^POST \/story\/attempts$/, {
        game_id: 's1', access_token: 'practice-token', view: hand, events: [], pack_key: 'black-clover-s1', season_id: 'season',
        chapter_id: 'trial', chapter_title: 'The Grimoire and the Chains', rival: 'Revchi', character,
        rewards_eligible: true, objective,
      }],
      [/^POST \/practice\/s1\/plays$/, { events: [], objective: met,
        view: { ...hand, version: 1, turn: null, hand: [], legal_moves: [], card_counts: [0, 1], escape_order: [0],
          outcome: { reason: 'donkey', seat: 1 } } }],
      [/^POST \/story\/attempts\/s1\/result$/, () => {
        cleared = true;
        return { escaped: true, first_clear: true, points: 10, coins: 15, objective: met };
      }],
    ] });
    await click('Enter story mode');
    await click('Open The Grimoire and the Chains');
    await see('Grimoire day in Hage');
    expect(backend.called('POST /story/attempts')).toBe(false);
    await click('Skip story');
    await waitFor(() => backend.called('"chapter_id":"trial","route":"reef"'), 'chapter attempt');
    await click('Ace of Spades');
    await playPicked();
    await click('View result');
    await see('My chains');
    await click('Next chapter');
    await see('this year’s entrance exam');
    await click('Chapters');
    await see('1 of 26 chapters cleared');
    expect(backend.called('POST /practice {"seats"')).toBe(false); // no local duel
  });

  test('keeps the local story when the black-clover season is over, missing or unreadable', async () => {
    for (const manifest of [cloverManifest('2020-02-01T00:00:00Z'), () => Response.json(null),
      () => new Response(null, { status: 503 })]) {
      const backend = open({ overrides: [[/^GET \/seasons\/active\/manifest$/, manifest]] });
      await click('Enter story mode');
      await see('Pick Asta or Yuno');
      await waitFor(() => backend.called('GET /seasons/active/manifest'), 'season lookup');
      await see('Chronicle to the Spade Kingdom');
      await new Promise(resolve => setTimeout(resolve, 20));
      expect(document.querySelector('.story-map')).toBeNull();
      root.unmount();
    }
  });
});

// The finals view of a qualified player while the finals are open.
const finalsView = (changes: object = {}) => ({
  title: 'Wizard King, Season 1', opens_at: '2020-01-01T00:00:00Z', closes_at: '2999-01-01T00:00:00Z', open: true,
  online_points: 160, online_target: 150, chapters_cleared: 26, chapters_total: 26, qualified: true, min_matches: 5,
  standings: [
    { player_id: '22222222-2222-2222-2222-222222222222', display_name: 'Pal', played: 6, average: 0.75, firsts: 3, ranked: true, champion: true },
    { player_id: me.id, display_name: me.display_name, played: 2, average: 0.5, firsts: 0, ranked: false, champion: false },
  ],
  ...changes,
});
const finalsRoom = (changes: object = {}) => ({
  id: 'r1', host_id: me.id, capacity: 3, status: 'waiting', finals: true,
  seats: [
    { player_id: me.id, display_name: 'Tester', ready: false, bot: false },
    { player_id: '22222222-2222-2222-2222-222222222222', display_name: 'Pal', ready: false, bot: false },
  ],
  ...changes,
});
const champions = [{ season_id: 'earlier', title: 'Wizard King, Season 1',
  player_id: '22222222-2222-2222-2222-222222222222', display_name: 'Pal' }];
const inCloverSeason = (finals: unknown, ...more: [RegExp, unknown][]): [RegExp, unknown][] => [
  ...more,
  [/^GET \/seasons\/active\/manifest$/, cloverManifest()],
  [/\/story\/chapters$/, cloverChapters(false)],
  [/^GET \/seasons\/season\/finals$/, finals],
];
const chooseSeats = (seats: number) => {
  const select = document.querySelector<HTMLSelectElement>('.finals-table-form select')!;
  Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')!.set!.call(select, String(seats));
  select.dispatchEvent(new window.Event('change', { bubbles: true }) as unknown as Event);
};

describe('road to Wizard King', () => {
  test('asks a guest to sign in and calls neither finals endpoint', async () => {
    const backend = open({ overrides: inCloverSeason(finalsView()) });
    await click('Enter story mode');
    await see('0 of 26 chapters cleared');
    expect(document.querySelector('.finals-road')?.textContent).toContain('Sign in to track your qualification');
    expect(backend.called('/finals')).toBe(false);
    expect(backend.called('/seasons/champions')).toBe(false);
  });

  test('stays hidden for a season without finals', async () => {
    const backend = open({ signedIn: true, overrides: inCloverSeason(() => Response.json(
      { error: { code: 'finals_not_found', message: 'This season has no finals' } }, { status: 404 })) });
    await click('Enter story mode');
    await see('0 of 26 chapters cleared');
    await waitFor(() => backend.called('GET /seasons/season/finals'), 'finals lookup');
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(document.querySelector('.finals-road')).toBeNull();
  });

  test('shows progress, what is missing and the standings without a create button', async () => {
    for (const changes of [
      { qualified: false, online_points: 149, chapters_cleared: 24 },
      { open: false, opens_at: '2998-01-01T00:00:00Z', standings: [] },
    ]) {
      open({ signedIn: true, overrides: inCloverSeason(finalsView(changes), [/^GET \/seasons\/champions$/, champions]) });
      await click('Enter story mode');
      await see('Finals standings');
      const panel = document.querySelector('.finals-road')!.textContent!;
      if ('qualified' in changes) {
        expect(panel).toContain('24/26');
        expect(panel).toContain('149/150');
        expect(panel).toContain('To qualify you need 2 more chapters and 1 more online point.');
        expect(panel).toContain('They close in');
        const rows = [...document.querySelectorAll('.finals-standings li')].map(row => row.textContent);
        expect(rows[0]).toContain('1PalWizard King, Season 16 played · 3 firsts0.75');
        expect(rows[1]).toContain('–Tester (you)Unranked · 2 of 5 matches0.50');
      } else {
        expect(panel).toContain('You have qualified for the finals.');
        expect(panel).toContain('The finals open in');
        expect(panel).toContain('No finals matches yet.');
      }
      expect(panel).not.toContain('Create finals table');
      root.unmount();
    }
  });

  test('creates a finals table with the chosen seats and labels the room', async () => {
    const backend = open({ signedIn: true, overrides: inCloverSeason(finalsView(),
      [/^GET \/seasons\/champions$/, champions],
      [/^POST \/rooms$/, finalsRoom()],
      [/^GET \/matchmaking\/status$/, { status: 'room', room_id: 'r1' }],
      [/^GET \/rooms\/r1$/, finalsRoom()]) });
    await click('Enter story mode');
    await see('Create finals table');
    expect([...document.querySelectorAll('.finals-table-form option')].map(option => option.textContent))
      .toEqual(['2 players', '3 players', '4 players']);
    chooseSeats(3);
    await click('Create finals table');
    await see('Season finals · qualified players only');
    expect(backend.called('POST /rooms {"capacity":3,"finals":true}')).toBe(true);
    const roster = document.querySelector('.room-roster')!;
    await waitFor(() => roster.textContent?.includes('PalWizard King, Season 1'), 'title by the holder’s seat');
    expect(roster.textContent).not.toContain('YouWizard');
    expect(document.body.textContent).toContain('Get invite link');
    expect(document.querySelector('.ready-board')?.textContent).not.toContain('bot');
  });

  test('explains in plain words why a finals table was refused', async () => {
    for (const [status, code, words] of [
      [403, 'finalists_only', 'Only qualified players can sit at a finals table.'],
      [409, 'finals_closed', 'The finals are not open.'],
      [422, undefined, 'A finals table seats 2, 3 or 4 players.'],
    ] as const) {
      open({ signedIn: true, overrides: inCloverSeason(finalsView(), [/^POST \/rooms$/,
        () => Response.json({ error: { code, message: 'server words' } }, { status })]) });
      await click('Enter story mode');
      await click('Create finals table');
      await see(words);
      expect(document.body.textContent).not.toContain('server words');
      root.unmount();
    }
  });

  test('offers the finals table in the lobby and says why it closed at the start', async () => {
    let gone = false;
    const ready = finalsRoom({ status: 'ready', start_at_ms: Date.now() + 20_000,
      seats: finalsRoom().seats.map(seat => ({ ...seat, ready: true })) });
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/auth\/me\/play-setup$/, { display_name: 'Tester', display_name_required: false, character_id: 'c1',
        season_id: 'season', season_title: 'Road to Wizard King', season_cast: [character] }],
      [/^GET \/seasons\/season\/finals$/, finalsView()],
      [/^POST \/rooms$/, ready],
      [/^GET \/rooms\/r1$/, () => gone
        ? Response.json({ error: { code: 'room_not_found', message: 'Room not found' } }, { status: 404 }) : ready],
    ] });
    await click('Play Online: enter lobby');
    await click('Create finals table');
    await see('Finals table');
    expect(backend.called('POST /rooms {"capacity":4,"finals":true}')).toBe(true);
    gone = true;
    window.dispatchEvent(new window.Event('focus'));
    await see('Your finals table closed before the match started: the finals have closed, or someone at the table no longer qualifies.');
  });
});

describe('signed-in player', () => {
  test('holds back later chronicle arcs until their week of the Royal Knights Trials season', async () => {
    const start = Date.now() - 86_400_000;
    open({ signedIn: true, overrides: [[/^GET \/seasons\/active\/manifest$/, {
      season_id: 'season', pack_key: 'royal-trials-v1',
      starts_at: new Date(start).toISOString(), ends_at: new Date(start + 21 * 86_400_000).toISOString(),
      pack: { anime_id: 'royal-knights-trials', title: 'Royal Knights Trials', description: 'A trial of trust.',
        cast: [character], routes: ['storm', 'reef', 'seal'] },
    }]] });
    await click('Enter story mode');
    await click('Chronicle to the Spade Kingdom');
    await see('A new arc opens each week');
    const elves = document.querySelector('[data-arc="elves"]');
    expect(elves?.hasAttribute('data-held')).toBe(true);
    expect(elves?.textContent).toContain('Opens');
    expect(document.querySelector('[data-arc="spade"]')?.textContent).toContain('Not out yet');
    expect(document.querySelector('[data-arc="eye"]')?.hasAttribute('data-held')).toBe(false);
    expect([...document.querySelectorAll<HTMLButtonElement>('[data-arc="elves"] .chronicle-chapter')].every(button => button.disabled)).toBe(true);
  });

  test('plays a chronicle duel with local progress while signed in', async () => {
    const backend = open({ signedIn: true });
    await click('Enter story mode');
    await click('Chronicle to the Spade Kingdom');
    await see('The Temple Current');
    const chapterButtons = document.querySelectorAll<HTMLButtonElement>('.chronicle-chapter');
    expect(chapterButtons).toHaveLength(18);
    expect(chapterButtons[1]?.disabled).toBe(true);
    expect(chapterButtons[17]?.textContent).toContain('Dawn Over Spade');
    await click('Capital After Dark');
    await see('Lanterns go out');
    await click('Skip story');
    await see('Rades');
    expect(backend.called('POST /practice {"seats":3,"level":"medium"}')).toBe(true);
    await click('Hint');
    await playPicked();
    await click('Skip');
    await click('View result');
    await see('The evacuation route lights up again.');
    await click('Next chapter');
    await see('I can keep the water back');
    expect(localStorage.getItem('donke.campaign.chronicle.cleared')).toBe('1');
    expect(backend.called('POST /story/attempts')).toBe(false);
  });

  test('previews independent character outfits, themes and emotes in the store', async () => {
    open({ signedIn: true });
    await click('Progress');
    await click('Store');
    await click('Characters');
    await click('Asta');
    await see('Forgeguard');
    await see('Embers at the Forge');
    await click('Cut Clean');
    await waitFor(() => document.querySelector('.collection-reaction'), 'Asta reaction');
    expect(document.querySelector('.collection-reaction')?.getAttribute('data-accent')).toBe('strike');
    await click('All characters');
    await click('Noelle');
    await see('Pearl-Tide Regalia');
    await see('The Tide Holds');
    expect(document.querySelector('.collection-reaction')).toBeNull();
    await click('Court Bow');
    await waitFor(() => document.querySelector('.collection-reaction'), 'Noelle reaction');
    expect(document.querySelector('.collection-reaction')?.getAttribute('data-collection-hero')).toBe('noelle');
    expect(document.querySelector('.collection-reaction')?.getAttribute('data-accent')).toBe('salute');
  });

  test('shows an owned equipped card skin in the player hand with the same card labels', async () => {
    open({ signedIn: true, overrides: [[/^GET \/store\/catalog$/, [
      { sku: 'asta_cinder_cut_skin', label: 'Cinder Cut', slot: 'card_skin', price: 120,
        owned: true, equipped: true, available: true },
    ]]] });
    await click('Play vs bots');
    await click('Start practice');
    await waitFor(() => !!document.querySelector('.arena-dock .face[data-skin="asta_cinder_cut_skin"]'), 'equipped skin');
    const skinned = document.querySelector<HTMLElement>('.arena-dock .face[data-skin="asta_cinder_cut_skin"]')!;
    expect(skinned.hasAttribute('data-skin-art')).toBe(true);
    expect(skinned.style.getPropertyValue('--donke-card-stock')).toContain('/story/packs/royal-trials-v1/assets/asta_cinder_cut_skin');
    expect(document.querySelector('.arena-dock button[aria-label="Ace of Spades"] .face')?.getAttribute('aria-label')).toBe('Ace of Spades');
    expect(document.querySelector('.arena-dock button[aria-label="Two of Hearts"]')?.hasAttribute('disabled')).toBe(true);
  });

  test('requires both a username and a character for a new online account', async () => {
    let setup = { display_name: 'Player 123', display_name_required: true, character_id: null as string | null,
      season_id: 'season', season_title: 'Season One', season_cast: [character] };
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/auth\/me\/play-setup$/, () => setup],
      [/^PUT \/auth\/me\/play-setup$/, () => {
        setup = { ...setup, display_name: 'Mira', display_name_required: false, character_id: 'yuno' };
        return setup;
      }],
    ] });
    await click('Play Online: enter lobby');
    await see('Create your player');
    expect(document.body.textContent).not.toContain('Find ranked match');
    await type('input[name="username"]', '  Mira  ');
    expect(document.querySelector<HTMLButtonElement>('.online-setup button[type="submit"]')?.disabled).toBe(true);
    await click('Golden Dawn');
    await click('Yuno');
    await click('Save and enter lobby');
    await see('Find ranked match');
    await see('1200 MMR · Yuno');
    expect(backend.called('PUT /auth/me/play-setup {"season_id":"season","character_id":"yuno","display_name":"Mira"}')).toBe(true);
  });

  test('offers the free heroes with their 2D portrait, never a 3D rig', async () => {
    const heroes = [['spade-shadow', 'Spade Shadow'], ['heart-flame', 'Heart Flame'], ['diamond-crystal', 'Diamond Crystal'], ['club-thorn', 'Club Thorn']]
      .map(([id, name]) => ({ id, name, title: 'Free hero', stage_theme: 'tempest', model_url: '/models/tempest.glb', free: true }));
    let setup = { display_name: me.display_name, display_name_required: false, character_id: null as string | null,
      season_id: 'season', season_title: 'Season One', season_cast: [...heroes, character] };
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/auth\/me\/play-setup$/, () => setup],
      [/^PUT \/auth\/me\/play-setup$/, () => { setup = { ...setup, character_id: 'heart-flame' }; return setup; }],
    ] });
    await click('Play Online: enter lobby');
    await see('Choose a character');
    const cards = document.querySelectorAll('.online-character-card');
    expect(cards.length).toBe(4);
    expect(document.querySelectorAll('.online-character-card .hero-free').length).toBe(4);
    expect(document.querySelector('.online-character-card img')?.getAttribute('src')).toContain('/art/heroes/hero-spade-shadow-face-v1.webp');
    expect(document.querySelector('canvas')).toBeNull();
    await click('Heart Flame');
    await click('Save and enter lobby');
    await see('1200 MMR');
    expect(backend.called('PUT /auth/me/play-setup {"season_id":"season","character_id":"heart-flame"}')).toBe(true);
    expect(document.querySelector('.lobby-identity img')?.getAttribute('src')).toContain('hero-heart-flame-face-v1.webp');
  });

  test('asks a returning player for a fresh season character without asking for a username', async () => {
    let setup = { display_name: me.display_name, display_name_required: false, character_id: null as string | null,
      season_id: 'new-season', season_title: 'New Season', season_cast: [character] };
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/auth\/me\/play-setup$/, () => setup],
      [/^PUT \/auth\/me\/play-setup$/, () => { setup = { ...setup, character_id: character.id }; return setup; }],
    ] });
    await click('Play Online: enter lobby');
    await see('Choose a character');
    expect(document.querySelector('input[name="username"]')).toBeNull();
    await click('Asha');
    await click('Save and enter lobby');
    await see('1200 MMR · Asha');
    expect(backend.called('PUT /auth/me/play-setup {"season_id":"new-season","character_id":"c1"}')).toBe(true);
  });

  test('shows the season title on the holder’s profile', async () => {
    open({ signedIn: true, overrides: [[/^GET \/seasons\/champions$/, [{ season_id: 'earlier',
      title: 'Wizard King, Season 1', player_id: me.id, display_name: me.display_name }]]] });
    await click('Profile');
    await waitFor(() => document.querySelector('.account-identity .player-title')?.textContent === 'Wizard King, Season 1', 'title');
  });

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
    await click('Enter story mode');
    await click('Season challenges and rewards');
    await see('Season One');
    await click('Play story duel');
    await see('STORY DUEL');
    (await waitFor(() => document.querySelector<HTMLInputElement>('.strike-call input'), 'strike call')).click();
    await click('Ace of Spades');
    await playPicked();
    await click('Skip');
    await click('View result');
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
    await see('100 coins');
    await click('Rewards');
    await click('Claim');
    await waitFor(() => backend.called('POST /seasons/season/tiers/1/claim'), 'claim');
    await click('Friends');
    await click('Accept');
    await waitFor(() => backend.called('PUT /friends/'), 'accept');
  });

  test('opens the story hub from the squad finale', async () => {
    open({ signedIn: true, overrides: [[/^GET \/seasons\/squads$/, {
      active_season_id: 'season',
      squads: [{
        season_id: 'season', title: 'Season One', completed: 0, target: 2, contributed: false, coins: 60,
        cosmetic: 'Squad Finale', claim_deadline: '2999-01-01T00:00:00Z', can_claim: false, claimed: false,
      }],
    }]] });
    await click('Friends');
    await click('Party');
    await click('Go to story duel');
    await see('Black Clover Story');
    await see('Season One'); // the season duel the squad needs is already open
  });

  test('chats privately with a friend', async () => {
    const friend = '22222222-2222-2222-2222-222222222222';
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/friends$/, [{ player: { id: friend, display_name: 'Pal', mmr: 1000 }, status: 'friends', online: true }]],
      [/^POST \/chat\//, {}],
    ] });
    await click('Friends');
    await click('Chat');
    await see('Chat with Pal');
    await see('hello table');
    await type('.chat-panel input', 'duel tonight?');
    await click('Send message');
    await waitFor(() => backend.called('POST /chat/friend:' + friend + ' {"text":"duel tonight?"}'), 'friend message');
    await click('Close chat');
    expect(document.querySelector('.chat-panel')).toBeNull();
  });

  test('times a matchmaking search with the server clock', async () => {
    // A server clock an hour behind the device: the search is 30 seconds old.
    const server = Date.now() - 3_600_000;
    open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, {
      status: 'queued', mode: 'classic', enqueued_at_ms: server - 30_000, server_now_ms: server,
    }]] });
    await click('Play Online: enter lobby');
    await waitFor(() => /Searching for 3[0-2]s/.test(document.body.textContent ?? ''), 'server-timed search');
  });

  test('returning from a locked screen reconnects a dropped live socket at once', async () => {
    const backend = open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await waitFor(() => backend.called('WS /api/v1/games/g9/ws'), 'first connection');
    const connections = () => backend.calls.filter(call => call.startsWith('WS /api/v1/games/g9/ws')).length;
    expect(connections()).toBe(1);
    backend.drop();
    document.dispatchEvent(new window.Event('visibilitychange'));
    await waitFor(() => connections() === 2, 'reconnected on wake');
  });

  test('a reconnect retires the old socket, so the server closing it does not end the match', async () => {
    const backend = open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await waitFor(() => backend.called('WS /api/v1/games/g9/ws'), 'first connection');
    backend.drop();
    document.dispatchEvent(new window.Event('visibilitychange'));
    await waitFor(() => backend.calls.filter(call => call.startsWith('WS /api/v1/games/g9/ws')).length === 2, 'reconnected');
    backend.closeSocket(0, 4409);
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(document.body.textContent).not.toContain('The live connection ended');
  });
  test('a move sent just before the tab was discarded is resent with the same request id', async () => {
    const move = { card: { suit: 'Spades', rank: 'Ace' }, request_id: 'req-locked', expected_version: 1 };
    const backend = open({ signedIn: true, tab: { 'donke.live-move:g9': JSON.stringify(move) },
      overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await waitFor(() => backend.called('"request_id":"req-locked"'), 'pending move resent');
    await waitFor(() => sessionStorage.getItem('donke.live-move:g9') === null, 'move cleared after its ack');
  });

  test('a practice table kept by a discarded tab is restored from the server', async () => {
    const saved = { kind: 'practice', session: { game_id: 'p1', access_token: 'practice-token', view: {}, events: [] } };
    const backend = open({ tab: { 'donke.table': JSON.stringify(saved) } });
    await see('Drag a card onto the table to play it');
    expect(backend.called('GET /practice/p1')).toBe(true);
  });

  test('offers to install the app once the browser allows it, and installs on tap', async () => {
    const { startApp } = await import('../src/shared/pwa/app');
    startApp();
    open({});
    await see('Play vs bots');
    expect(document.body.textContent).not.toContain('Install');
    let prompted = 0;
    const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: async () => { prompted += 1; }, userChoice: Promise.resolve({ outcome: 'accepted' }),
    });
    window.dispatchEvent(offer);
    expect(offer.defaultPrevented).toBe(true);
    await click('Install the DonKE app');
    expect(prompted).toBe(1);
    await waitFor(() => !document.querySelector('[aria-label="Install the DonKE app"]'), 'the install button to go');
  });

  test('a room filled by bots shows the whole table, not a one-on-one', async () => {
    const seats = [
      { player_id: me.id, display_name: 'Tester', ready: true, bot: false },
      ...[1, 2, 3].map(n => ({ player_id: null, display_name: 'Bot ' + n, ready: true, bot: true })),
    ];
    open({ signedIn: true, overrides: [
      [/^GET \/matchmaking\/status$/, { status: 'room', room_id: 'r3', mode: 'classic' }],
      [/^GET \/rooms\/r3$/, { id: 'r3', host_id: me.id, capacity: 4, status: 'ready', mode: 'classic', seats,
        start_at_ms: Date.now() + 20_000, server_now_ms: Date.now() }],
    ] });
    await click('Play Online: enter lobby');
    await see('You + 3 bots · 4 seats');
    await see('You are ready');
    expect(document.body.textContent).not.toContain('1/1');
  });

  test('shows character art in the ready-check roster and labels bots', async () => {
    const seats = [
      { player_id: me.id, display_name: 'Tester', ready: false, bot: false },
      { player_id: 'pal', display_name: 'Pal', ready: true, bot: false, character_id: 'yuno' },
      { player_id: null, display_name: 'House seat', ready: true, bot: true, character_id: 'asta' },
    ];
    open({ signedIn: true, overrides: [
      [/^GET \/matchmaking\/status$/, { status: 'room', room_id: 'r3', mode: 'classic' }],
      [/^GET \/rooms\/r3$/, { id: 'r3', host_id: me.id, capacity: 3, status: 'waiting', mode: 'classic', seats }],
    ] });
    await click('Play Online: enter lobby');
    await see('Pal');
    const [player, friend, bot] = document.querySelectorAll('.room-roster > li');
    expect(player?.querySelector('.clover-avatar img')?.getAttribute('src')).toBe('/art/clover-avatar.webp');
    expect(friend?.querySelector('.match-character-avatar img')?.getAttribute('src')).toBe('/art/clover-yuno.webp');
    expect(bot?.querySelector('.match-character-avatar img')?.getAttribute('src')).toBe('/art/clover-asta.webp');
    expect(bot?.querySelector('span:last-of-type')?.textContent).toBe('Bot');
  });

  test('creates a private room, reads its chat and leaves', async () => {
    const backend = open({ signedIn: true });
    await click('Play Online: enter lobby');
    await click('Create private room');
    await see('2 of 4 seats filled');
    await click('Ready');
    await click('Open room chat');
    await see('hello table');
    expect(document.querySelector<HTMLInputElement>('.timeline input')?.maxLength).toBe(200);
    await click('Leave room');
    await see('Find ranked match');
    expect(backend.called('POST /rooms/r1/leave')).toBe(true);
  });

  test('plays a card in a live match over the ticketed socket and leaves', async () => {
    const backend = open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await see('Live match');
    await waitFor(() => backend.called('WS /api/v1/games/g9/ws donke.v1,ticket.t'), 'live socket connection');
    await click('Ace of Spades');
    await playPicked();
    await waitFor(() => backend.called('"action":"play_card"'), 'move sent');
    await click('Leave match');
    await see('Find ranked match');
    expect(backend.called('"action":"leave"')).toBe(true);
  });

  test('shows the character and sends live chat and emotes without blocking a move', async () => {
    const backend = open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await see('Live match');
    await waitFor(() => document.querySelector('.own-chip .chip-face')?.getAttribute('src')?.includes('asta'), 'own chip avatar');
    await click('Chat');
    await type('input[maxlength="200"]', 'Good luck at the table');
    await click('Send');
    await see('Message sent.');
    await see('Good luck at the table');
    await click('Close');
    await click('Emote');
    await click('Applause');
    await waitFor(() => document.querySelector(".arena-reaction")?.textContent?.includes("Applause"), "the emote on the table");
    // The sender's own character pops out of their seat beside the emote.
    await waitFor(() => document.querySelector('.st-emote[data-own="true"] .st-emote-hero img'), 'own emote action');
    await click('Ace of Spades');
    await playPicked();
    await waitFor(() => backend.called('"action":"play_card"'), 'move after social commands');
  });

  test('shows another player’s emote as an action from their seat, and every Strike as a power cut', async () => {
    const backend = open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await see('Your turn');
    // The table's own chrome is slim: icon buttons with names, a turn pill, and no Character label.
    expect(document.querySelector('.st-bar [aria-label="Leave match"]')).not.toBeNull();
    expect(document.querySelector('.st-table')).not.toBeNull();
    await new Promise(resolve => setTimeout(resolve, 1600));
    backend.publish({ type: 'feed', id: Date.now() + '-5', seat: 1, kind: 'emote', value: 'gg' });
    await waitFor(() => document.querySelector('.st-emote[data-seat="1"][data-own="false"] .st-emote-hero img'), 'a seat’s emote action');
    expect(document.querySelector('.st-emote[data-seat="1"] .arena-reaction')?.textContent).toContain('Good game');
    // Someone else's Strike comes from their seat; yours crosses the whole screen.
    backend.publish({ type: 'events', sequence: 2, events: [{ event: 'vettu', cutter: 1, receiver: 0, pile: [] }] });
    await waitFor(() => document.querySelector('.strike-cut[data-variant="seat"][data-seat="1"][data-received]'), 'a seat’s power cut');
    expect(document.querySelector('.stadium')?.getAttribute('data-cut')).toBe('seat');
    await waitFor(() => !document.querySelector('.strike-cut'), 'the cut to end');
    backend.publish({ type: 'events', sequence: 3, events: [{ event: 'vettu', cutter: 0, receiver: 1, pile: [] }] });
    await waitFor(() => document.querySelector('.strike-cut[data-variant="own"] .cut-art img'), 'your power cut');
    expect(document.querySelector('.stadium')?.getAttribute('data-cut')).toBe('own');
  });

  test('celebrates a campaign clear with the chosen hero and an owned event outfit', async () => {
    open({ signedIn: true, overrides: [[/^GET \/store\/catalog$/, [
      { sku: 'bonus:past:1:emote', owned: true, slot: 'emote' },
    ]]] });
    await click('Enter story mode');
    await click('Yuno');
    await click('The Night in Hage');
    await click('Skip story');
    await click('Hint');
    await playPicked();
    await click('Skip');
    await click('View result');
    await see('Celebrate as Yuno');
    await click('Starlight sash');
    await waitFor(() => document.querySelector('[data-hero="yuno"][data-costume="sash"]'), 'campaign celebration');
  });

  test('sends owned event emotes as the sending seat’s character and keeps the hand playable', async () => {
    const sku = 'tier:season:25:emote';
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }],
      [/^GET \/store\/catalog$/, [
        { sku, slot: 'emote', owned: true, label: 'Season tier emote' },
        { sku: 'bonus:season:1:emote', slot: 'emote', owned: false, label: 'Streak bonus emote' },
      ]],
    ] });
    await click('Play Online: enter lobby');
    await click('Emote');
    await see('Collected emotes');
    expect(document.querySelector('dialog')?.textContent).not.toContain('Starlight sash');
    await click('Crest mantle');
    await waitFor(() => document.querySelector('.event-reaction')?.textContent?.includes('Anti-Magic'), 'Asta reaction');
    expect(backend.called('"emote":"' + sku + '"')).toBe(true);
    backend.publish({ type: 'feed', id: Date.now() + '-2', seat: 1, kind: 'emote', value: sku });
    backend.publish({ type: 'feed', id: Date.now() + '-3', seat: 1, kind: 'chat', value: 'Hello' });
    await waitFor(() => document.querySelector('.event-reaction')?.textContent?.includes('PalYuno'), 'sender identity after chat');
    expect(document.querySelector('.event-reaction')?.textContent).toContain('Star and wind magic');
    await click('Ace of Spades');
    await playPicked();
    await waitFor(() => backend.called('"action":"play_card"'), 'move after event');
  });

  test('previews a locked costume and claims and equips a server-earned event emote', async () => {
    const sku = 'tier:season:25:emote';
    const standard = { sku: null, title: 'Standard', motion: 'resolve' };
    const reward = { sku, title: 'Season tier emote', motion: 'flourish' };
    let claimed = false;
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/seasons\/rewards$/, () => [{ season_id: 'season', title: 'One', claim_deadline: '2999-01-01T00:00:00Z',
        gifts: [{ kind: 'tiers', key: '25', title: 'Tier 25', week: null, act: null, coins: 0, points: 0, cosmetic: 'emote', claimed }] }]],
      [/^POST .*tiers\/25\/claim$/, () => { claimed = true; return { credited: true }; }],
      [/^GET .*me\/emote$/, () => ({ selected: standard, options: claimed ? [standard, reward] : [standard] })],
      [/^PUT .*me\/emote$/, { selected: reward, options: [standard, reward] }],
    ] });
    await click('Enter story mode');
    await click('Season challenges and rewards');
    await click('Preview Starlight sash');
    await see('Close reward preview');
    expect(document.querySelector('.event-showcase')?.textContent).toContain(character.name);
    expect(backend.called('/bonus/1/claim')).toBe(false);
    await click('Close reward preview');
    await click('Claim Crest mantle');
    await see('Owned');
    const option = await waitFor(() => document.querySelector<HTMLOptionElement>('option[value="' + sku + '"]'), 'owned option');
    const select = option.parentElement as HTMLSelectElement;
    select.value = sku;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
    await waitFor(() => backend.called('PUT /seasons/season/me/emote {"sku":"' + sku + '"}'), 'saved emote');
    await click('Preview emote');
    await waitFor(() => document.querySelector('.event-showcase[data-costume="mantle"]'), 'earned mantle preview');
  });

  test('locks the ready button from the server cutoff', async () => {
    const now = Date.now();
    open({ signedIn: true, overrides: [
      [/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'ready-room' }],
      [/^GET \/rooms\/ready-room$/, {
        id: 'ready-room', host_id: me.id, capacity: 4, mode: 'ranked', status: 'ready',
        start_at_ms: now + 7000, ready_locks_at_ms: now - 1000, server_now_ms: now,
        seats: [{ player_id: me.id, display_name: me.display_name, ready: true, bot: false }],
      }],
    ] });
    await click('Play Online: enter lobby');
    await see('Ready locked');
    expect([...document.querySelectorAll('button')].find(button => button.textContent === 'Ready locked')?.disabled).toBe(true);
  });

  test('sorts a dealt hand before the server opens the first turn and presents a Strike before an escape', async () => {
    const backend = open({ signedIn: true, preparing: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await see('Arrange your hand');
    const cardOrder = () => [...document.querySelectorAll('[aria-label="Your hand"] button')].map(card => card.getAttribute('aria-label'));
    await click('Descending');
    await waitFor(() => cardOrder()[0] === 'Ace of Spades', 'descending hand');
    await click('Custom');
    await click('Ace of Spades');
    await click('Move right');
    expect(cardOrder()).toEqual(['Two of Hearts', 'Ace of Spades']);
    expect(document.body.textContent).not.toContain('Play card');
    backend.startTurns();
    await see('Your turn');
    expect(cardOrder()).toEqual(['Two of Hearts', 'Ace of Spades']);
    expect(document.querySelector('[aria-label="Seconds remaining"]')?.textContent).toBe('45s');
    backend.publish({ type: 'events', sequence: 2, events: [
      { event: 'card_played', seat: 1, card: { suit: 'Hearts', rank: 'Two' } },
      { event: 'vettu', cutter: 1, receiver: 0, pile: [] },
      { event: 'player_escaped', seat: 1 },
    ] });
    await see('Pal played Two of Hearts');
    await see('Pal cut. You picked up');
    await see('Pal escaped.');
  });

  test('resumes the live match and restores card order after a refresh', async () => {
    const backend = open({ signedIn: true, preparing: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await see('Arrange your hand');
    await click('Custom');
    await click('Ace of Spades');
    await click('Move left');

    root.unmount();
    root = createRoot(document.getElementById('root')!);
    root.render(createElement(App));
    await see('Arrange your hand');
    expect(document.querySelector('[aria-label="Sort hand"] [aria-pressed="true"]')?.textContent).toBe('Custom');
    expect(document.querySelector('[aria-label="Your hand"] button')?.getAttribute('aria-label')).toBe('Ace of Spades');
    expect(backend.calls.filter(call => call.startsWith('WS /api/v1/games/g9/ws')).length).toBe(2);
  });

  test('shows the acceptance cutoff and continues searching when the server requeues the player', async () => {
    let closed = false;
    const now = Date.now();
    open({ signedIn: true, overrides: [
      [/^GET \/matchmaking\/status$/, () => closed ? { status: 'queued' } : { status: 'matched', room_id: 'accept' }],
      [/^GET \/rooms\/accept$/, () => closed
        ? Response.json({ error: { code: 'room_not_found', message: 'Room not found' } }, { status: 404 })
        : { id: 'accept', host_id: me.id, status: 'waiting', mode: 'classic', capacity: 4,
          accept_until_ms: now + 20000, server_now_ms: now,
          seats: [{ player_id: me.id, display_name: me.display_name, ready: true, bot: false }] }],
    ] });
    await click('Play Online: enter lobby');
    await see('Accept before time runs out');
    expect(document.querySelector('[aria-label="Seconds left to accept"]')).not.toBeNull();
    closed = true;
    await see('You’re back in matchmaking.');
    await see('Finding a match…');
  });

  test('shows a live Strike in text and only asks for the spoken commentary', async () => {
    const backend = open({ signedIn: true, overrides: [[/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }]] });
    await click('Play Online: enter lobby');
    await see('Your turn');
    backend.publish({ type: 'events', sequence: 2, events: [{ event: 'vettu', cutter: 1, receiver: 0, pile: [] }] });
    await see('Pal cut. You picked up');
    expect(document.body.textContent).not.toMatch(/commentary/i);
    // The Strike may fetch its spoken line (/commentary/<seq>/voice), never a text feed.
    const asked = backend.calls.filter(call => call.includes('/commentary/'));
    expect(asked.every(call => /\/commentary\/\d+\/voice\b/.test(call))).toBe(true);
  });
});

describe('voice chat', () => {
  const friend = '22222222-2222-2222-2222-222222222222';
  const friends: [RegExp, unknown] = [/^GET \/friends$/,
    [{ player: { id: friend, display_name: 'Pal', mmr: 1000 }, status: 'friends', online: true }]];
  const joined = (session: string, other: string) => ({
    session, ice_servers: [], relay_only: false, peers: [{ player_id: friend, name: 'Pal', session: other }],
  });
  let devices: ReturnType<typeof fakeVoiceDevices>;
  afterEach(() => devices.restore());

  async function openFriendVoice(overrides: [RegExp, unknown][]) {
    // An empty chat: the default fake would repeat its message on every poll.
    const quiet: [RegExp, unknown] = [/^GET \/chat\//, { messages: [], next_after: null }];
    const backend = open({ signedIn: true, overrides: [friends, quiet, ...overrides] });
    await click('Friends');
    await click('Chat');
    await click('Join voice');
    return backend;
  }

  test('offers a connection, accepts the answer and mutes and leaves', async () => {
    devices = fakeVoiceDevices();
    // The fake friend answers whichever offer was just sent.
    let answered = false;
    const sent = { offer: '' };
    const backend: ReturnType<typeof fakeBackend> = await openFriendVoice([
      [/^POST \/voice-chat\/friend:[^/]+$/, joined('a', 'b')],
      [/\/poll$/, () => {
        sent.offer = backend?.calls.find(call => call.includes('"kind":"offer"')) ?? '';
        const signals = sent.offer && !answered ? [{ id: '1-0', from_id: friend, from_session: 'b', kind: 'answer',
          link: JSON.parse(sent.offer.slice(sent.offer.indexOf('{'))).link, data: '{"type":"answer","sdp":"x"}' }] : [];
        answered ||= signals.length > 0;
        return { peers: joined('a', 'b').peers, signals, next_after: null };
      }],
      [/\/signals$/, null],
      [/^DELETE \/voice-chat\//, null],
    ]);
    await see('Your microphone is on.');
    await see('Connected');
    expect(sent.offer).toContain('"to_session":"b"');
    await waitFor(() => backend.called('"kind":"candidate"'), 'candidate sent');
    // The outcome goes to the server log.
    await waitFor(() => backend.called('/report') && backend.called('"state":"connected"'), 'link reported');

    // A phone that hands the microphone to a call says so, then recovers.
    const track = devices.track as typeof devices.track & { onmute?: () => void; onunmute?: () => void };
    track.onmute?.();
    await see('Your device paused the microphone');
    track.onunmute?.();
    await waitFor(() => !document.body.textContent?.includes('Your device paused the microphone'), 'mic resumed');

    await click('Mute my mic');
    await see('Your microphone is muted.');
    expect(devices.track.enabled).toBe(false);
    await click('Mute Pal');
    await see('Muted by you');

    await click('Leave voice');
    await see('Join voice');
    expect(devices.track.stopped).toBe(true);
    expect(devices.connections.every(connection => connection.closed)).toBe(true);
    await waitFor(() => backend.called('DELETE /voice-chat/friend:' + friend + '?session=a'), 'left on the server');
  });

  test('answers an offer, then stops when another window takes over', async () => {
    devices = fakeVoiceDevices();
    let polls = 0;
    const backend = await openFriendVoice([
      [/^POST \/voice-chat\/friend:[^/]+$/, joined('b', 'a')],
      [/\/poll$/, () => ++polls > 2
        ? Response.json({ error: { code: 'voice_replaced', message: 'Voice chat moved to another window' } }, { status: 409 })
        : { peers: joined('b', 'a').peers, next_after: '2-0', signals: polls === 1 ? [
          // The candidate arrives first and waits for the offer.
          { id: '1-0', from_id: friend, from_session: 'a', link: 'l1', kind: 'candidate', data: '{"candidate":"theirs"}' },
          { id: '2-0', from_id: friend, from_session: 'a', link: 'l1', kind: 'offer', data: '{"type":"offer","sdp":"x"}' },
        ] : [] }],
      [/\/signals$/, null],
      [/^DELETE \/voice-chat\//, null],
    ]);
    await waitFor(() => backend.called('"kind":"answer"'), 'answer sent');
    expect(backend.called('"kind":"offer"')).toBe(false);
    expect(devices.connections[0]!.candidates).toEqual([{ candidate: 'theirs' }]);
    await see('Voice chat moved to another window');
    await see('Join voice');
    expect(devices.track.stopped).toBe(true);
  });

  test('explains a refused microphone without joining', async () => {
    devices = fakeVoiceDevices({ denied: true });
    const backend = await openFriendVoice([]);
    await see('Allow the microphone in your browser to talk.');
    expect(backend.called('POST /voice-chat/')).toBe(false);
  });

  test('offers voice at a table with another player, through the relay', async () => {
    devices = fakeVoiceDevices();
    const backend = open({ signedIn: true, overrides: [
      [/^GET \/matchmaking\/status$/, { status: 'matched', room_id: 'r2' }],
      [/^POST \/voice-chat\/match:g9$/, { ...joined('a', 'b'), relay_only: true }],
      [/\/poll$/, { peers: joined('a', 'b').peers, signals: [], next_after: null }],
      [/\/signals$/, null],
      [/^DELETE \/voice-chat\//, null],
    ] });
    await click('Play Online: enter lobby');
    await click('Voice');
    await click('Join voice');
    await waitFor(() => backend.called('"kind":"offer"'), 'offer sent');
    expect(devices.connections[0]!.config.iceTransportPolicy).toBe('relay');
    await click('Close');
    // Closing the dialog keeps the call, with a mute button at the table.
    await click('Mic off');
    expect(devices.track.enabled).toBe(false);
    expect(devices.track.stopped).toBe(false);
    await click('Leave match');
    await waitFor(() => devices.track.stopped, 'microphone released');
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

describe('first-visit guide', () => {
  const step = () => document.querySelector('.guide-eyebrow')?.textContent ?? '';
  const seen = () => localStorage.getItem('donke.guide.home');

  test('walks a new player through home and starts a practice match', async () => {
    open({ guide: true });
    await see('Begin the story');
    expect(step()).toContain('1 of 6');
    expect(document.querySelector('[role=dialog][aria-modal=true]')).not.toBeNull();
    // The spotlit control advances the tour too ("Tap here").
    await click('Tap here: Begin the story');
    await see('Practice against bots');
    for (const title of ['Learn the four rules', 'Play with friends', 'Find your way around', 'Ready, Magic Knight?']) {
      await click('Next ›');
      await see(title);
    }
    expect(step()).toContain('6 of 6');
    expect(seen()).toBeNull();
    // The guide's own button; the home tile behind it has the same name.
    document.querySelector<HTMLButtonElement>('.guide-note .clover-primary')!.click();
    await see('Practice match');
    expect(document.querySelector('.guide-layer')).toBeNull();
    expect(seen()).toBe('1');
  });

  test('skipping is remembered and How to Play offers the tour again', async () => {
    open({ guide: true });
    await click('Skip tour');
    await waitFor(() => !document.querySelector('.guide-layer'), 'tour closed');
    expect(seen()).toBe('1');
    await click('How to Play');
    await click('Take the tour');
    await see('Begin the story');
    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
    await waitFor(() => !document.querySelector('.guide-layer'), 'tour closed by Escape');
  });

  test('returning players skip the tour', async () => {
    open();
    await see('Play vs bots');
    expect(document.querySelector('.guide-layer')).toBeNull();
  });
});

describe('app boundary', () => {
  test('shows a recovery screen instead of a blank page when a child crashes', async () => {
    const { AppBoundary } = await import('../src/app/components/AppBoundary');
    function Boom(): never { throw new Error('boom'); }
    document.body.innerHTML = '<div id="root"></div>';
    root = createRoot(document.getElementById('root')!);
    root.render(createElement(AppBoundary, null, createElement(Boom)));

    await see('Something went wrong');
    const reload = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Reload');
    expect(reload).toBeTruthy();
    // React and the boundary both log the deliberate crash; that is expected here.
    problems = [];
  });
});

test('the store remains usable during an achievements outage and applies equipped cosmetics', async () => {
  let available = false;
  let equipped = false;
  const backend = open({ signedIn: true, overrides: [
    [/^GET \/achievements$/, () => available ? { achievements: [] } : Response.json({ detail: 'Achievements unavailable' }, { status: 503 })],
    [/^GET \/store\/catalog$/, () => [{ sku: 'monsoon_back', label: 'Monsoon card back', slot: 'card_back',
      price: 60, owned: true, equipped, available: true }]],
    [/^PUT \/store\/monsoon_back\/equip$/, () => { equipped = true; return new Response(null, { status: 204 }); }],
  ] });
  await click('Progress');
  await see('Achievements unavailable');
  await click('Store');
  await see('Monsoon card back');
  await click('Equip');
  await see('Equipped');
  expect(backend.called('PUT /store/monsoon_back/equip')).toBe(true);
  await click('Overview');
  available = true;
  await click('Retry achievements');
  await see('No achievements yet.');
  await click('Profile');
  await see('Monsoon card back');
  expect(document.querySelector('[data-sku="monsoon_back"]')).not.toBeNull();
});

test('the store confirms a purchase before debiting coins and refreshes ownership', async () => {
  let bought = false;
  const backend = open({ signedIn: true, overrides: [
    [/^GET \/store\/wallet$/, () => ({ coins: bought ? 40 : 100 })],
    [/^GET \/store\/catalog$/, () => [
      { sku: 'monsoon_back', label: 'Monsoon card back', slot: 'card_back',
        price: 60, owned: bought, equipped: false, available: true },
      { sku: 'holiday_frame', label: 'Holiday frame', slot: 'frame',
        price: 110, owned: false, equipped: false, available: true },
    ]],
    [/^POST \/store\/monsoon_back\/buy$/, () => { bought = true; return { coins: 40 }; }],
  ] });
  await click('Progress');
  await click('Store');
  await see('Need 10 more coins');
  expect(document.querySelector<HTMLButtonElement>('[aria-label="Buy Holiday frame"]')?.disabled).toBe(true);
  await click('Buy Monsoon card back');
  await see('Balance after purchase');
  expect(bought).toBe(false);
  await click('Cancel');
  expect(bought).toBe(false);
  await click('Buy Monsoon card back');
  await click('Confirm purchase');
  await see('Monsoon card back added to your collection.');
  await see('Balance: 40 coins');
  await see('Owned');
  expect(backend.calls.filter(call => call.startsWith('POST /store/monsoon_back/buy'))).toHaveLength(1);
});

test.each([
  ['Ends in 2 days', (2 * 24 + 12) * 3_600_000],
  ['Ends in 3 hours', 3.5 * 3_600_000],
  ['Ends in 15 minutes', 14.5 * 60_000],
  ['Season ended', -60_000],
])('the season countdown displays %s', async (label, remaining) => {
  const endsAt = new Date(Date.now() + remaining).toISOString();
  open({ signedIn: true, overrides: [[/^GET \/seasons\/current$/, {
    season: { id: 'season', theme: 'Grimoire', pack_key: null, ends_at: endsAt },
    points: 0, stars: 0, tiers: [], weekly: [], bonus: [],
  }]] });
  await click('Progress');
  await click('Rewards');
  await waitFor(() => document.querySelector('.season-deadline strong')?.textContent === label, label);
  expect(document.querySelector('.season-deadline time')?.getAttribute('datetime')).toBe(endsAt);
});

test('the packed season displays three bonus steps and claims an earned reward', async () => {
  let claimed = false;
  const backend = open({ signedIn: true, overrides: [
    [/^GET \/seasons\/current$/, () => ({
      season: { id: 'season', theme: 'Grimoire', pack_key: 'pack' },
      points: 0, stars: 2, tiers: [], weekly: [],
      bonus: [
        { tier: 1, stars: 1, reward: 'emote', claimed: true },
        { tier: 2, stars: 2, reward: 'card_back', claimed },
        { tier: 3, stars: 3, reward: 'title', claimed: false },
      ],
    })],
    [/^POST \/seasons\/season\/bonus\/2\/claim$/, () => { claimed = true; return { credited: true }; }],
  ] });
  await click('Progress');
  await click('Rewards');
  await see('Bonus track');
  const step = (tier: number) => document.querySelector<HTMLButtonElement>('[aria-label="Claim bonus step ' + tier + '"]');
  expect(document.querySelectorAll('.season-bonus li')).toHaveLength(3);
  expect(step(1)?.textContent?.trim()).toBe('Claimed');
  expect(step(3)?.disabled).toBe(true);
  expect(step(4)).toBeNull();
  await click('Claim bonus step 2');
  await waitFor(() => step(2)?.textContent?.trim() === 'Claimed', 'claimed bonus reward');
  expect(step(2)?.disabled).toBe(true);
  expect(backend.called('POST /seasons/season/bonus/2/claim')).toBe(true);
});

test('daily match coins use the separate wallet summary and refresh after the reset', async () => {
  const reset = Date.now() + 1400;
  let resetReads = 0;
  open({ signedIn: true, overrides: [[/^GET \/store\/wallet$/, () => {
    const newDay = Date.now() >= reset;
    if (newDay) resetReads++;
    return { coins: 235, daily_match_coins: newDay
      ? { earned: 0, limit: 100, resets_at: new Date(reset + 3600000).toISOString() }
      : { earned: 100, limit: 100, resets_at: new Date(reset).toISOString() } };
  }]] });
  await click('Progress');
  await see('235 coins');
  await see('Daily limit reached.');
  expect(document.querySelector('.daily-earnings time')?.getAttribute('datetime')).toBe(new Date(reset).toISOString());
  await see('0 / 100 coins');
  await waitFor(() => document.querySelector('.daily-earnings progress')?.getAttribute('value') === '0', 'new day earnings');
  expect(resetReads).toBeGreaterThanOrEqual(1);
});

test('the store links to the season road, which claims unlocked tiers and updates the balance', async () => {
  let claimed = false;
  open({ signedIn: true, overrides: [
    [/^GET \/seasons\/current$/, () => ({ season: { id: 'season', theme: 'Grimoire', pack_key: 'pack' },
      points: 10, stars: 0, weekly: [], bonus: [], perks: [{ key: 'boost', tier: 2, title: 'Coin boost', active: false }],
      tiers: [{ tier: 1, points: 10, coins: 6, claimed }, { tier: 2, points: 20, coins: 7, claimed: false }] })],
    [/^GET \/store\/wallet$/, () => ({ coins: claimed ? 26 : 20 })],
    [/^POST \/seasons\/season\/tiers\/1\/claim$/, () => { claimed = true; return { credited: true }; }],
  ] });
  await click('Progress');
  await click('Store');
  await see('1 reward ready to claim');
  await click('Season road');
  await see('10 to tier 2');
  expect(document.querySelector('.season-road-badge')?.getAttribute('aria-label')).toBe('Tier 1 reached');
  expect(document.querySelector('.season-road-perk')?.textContent).toBe('Coin boost');
  expect(document.querySelector('[data-tier="2"]')?.hasAttribute('data-current')).toBe(true);
  expect(document.querySelector<HTMLButtonElement>('[aria-label="Claim tier 2"]')?.disabled).toBe(true);
  await click('Claim tier 1');
  await see('Tier 1 reward claimed.');
  expect(document.querySelector<HTMLButtonElement>('[aria-label="Claim tier 1"]')?.disabled).toBe(true);
  await click('Store');
  await see('Balance: 26 coins');
});

test('redeems a medal shop offer and refreshes the server balance', async () => {
  let redeemed = false;
  open({ signedIn: true, overrides: [
    [/^GET \/events\/medals$/, () => [{ season_id: 'season', title: 'Magic Knights', ends_at: '2999-01-01T00:00:00Z',
      redeem_until: '2999-01-04T00:00:00Z', points: 3, medals: redeemed ? 2 : 5, bonus_in: 3, character_id: 'asta',
      offers: [{ sku: 'signature:asta:emote', title: 'Asta signature emote', price: 3, owned: redeemed }] }]],
    [/^POST \/events\/season\/offers\/signature%3Aasta%3Aemote\/redeem$/, () => { redeemed = true; return {}; }],
  ] });
  await click('Progress');
  await click('Store');
  await see('3 event points · 5 medals');
  await click('Redeem Asta signature emote');
  await see('3 event points · 2 medals');
  expect(document.querySelector<HTMLButtonElement>('[aria-label="Redeem Asta signature emote"]')?.disabled).toBe(true);
});
