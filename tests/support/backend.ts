// An in-memory DonkE backend: fixed responses, a scripted match socket, and a
// log of every call, so screen tests can assert what the app asked for.
import { readFile } from 'node:fs/promises';

export const me = { id: '11111111-1111-1111-1111-111111111111', display_name: 'Tester', mmr: 1200 };
const pal = { id: '22222222-2222-2222-2222-222222222222', display_name: 'Pal', mmr: 1000 };
const later = '2999-01-01T00:00:00Z';
const past = '2020-01-01T00:00:00Z';
const ace = { suit: 'Spades', rank: 'Ace' };
const two = { suit: 'Hearts', rank: 'Two' };
const hand = {
  version: 0, turn: 0, hand: [two, ace], legal_moves: [ace], card_counts: [2, 2, 2, 2],
  escape_order: [] as number[], table: [], outcome: null,
};
const finished = {
  ...hand, version: 5, turn: null, hand: [], legal_moves: [], card_counts: [0, 0, 0, 2], escape_order: [0, 1, 2],
  table: [{ seat: 0, card: ace }], outcome: { reason: 'donkey', seat: 3 },
};
const events = [
  { event: 'card_played', seat: 0, card: ace },
  { event: 'strike_call_resolved', success: true },
  { event: 'vettu', cutter: 0, receiver: 1, pile: [{ seat: 0, card: ace }, { seat: 1, card: two }] },
  { event: 'player_escaped', seat: 0 },
  { event: 'game_finished', outcome: finished.outcome },
];
export const character = { id: 'c1', name: 'Asha', title: 'Lead', stage_theme: 'crimson', model_url: '/models/crimson.glb' };
const practice = { game_id: 'p1', access_token: 'practice-token', view: hand, events: [] };
const story = {
  ...practice, game_id: 's1', pack_key: 'pack', season_id: 'season', chapter_id: 'ch1', chapter_title: 'Opening',
  rival: 'Keeper', character, rewards_eligible: true, can_call_strike: true,
  objective: { route: 'reef', count: 0, target: 1, met: false },
};
const emote = { sku: null, title: 'Standard', motion: 'resolve' };
const room = {
  id: 'r1', host_id: me.id, capacity: 4, status: 'waiting', finals: false,
  seats: [
    { player_id: me.id, display_name: 'Tester', ready: false, bot: false },
    { player_id: pal.id, display_name: 'Pal', ready: true, bot: false },
  ],
};

type Route = [RegExp, unknown];
const routes: Route[] = [
  [/^GET \/seasons\/champions$/, []],
  [/^GET \/seasons\/\w+\/finals$/, () => Response.json({ error: { code: 'finals_not_found', message: 'This season has no finals' } }, { status: 404 })],
  [/^GET \/campaign\/me$/, { starter: null, active: null, cleared: { asta: 0, yuno: 0 } }],
  [/^GET \/events\/medals$/, []],
  [/^GET \/notice$/, { message: 'Welcome notice' }],
  [/^POST \/practice$/, practice],
  [/^GET \/practice\/\w+$/, { view: hand, events: [] }],
  [/^DELETE \/practice\/\w+$/, null],
  [/^GET \/practice\/\w+\/hint$/, { best: ace }],
  [/^POST \/practice\/\w+\/plays$/, { view: finished, events, can_call_strike: false }],
  [/^GET \/auth\/me$/, me],
  [/^GET \/auth\/me\/play-setup$/, {
    display_name: me.display_name, display_name_required: false, character_id: null,
    season_id: null, season_title: null, season_cast: [],
  }],
  [/^POST \/auth\/logout$/, null],
  [/^GET \/seasons\/active\/manifest$/, {
    season_id: 'season', pack_key: 'pack', starts_at: past, ends_at: later,
    pack: { anime_id: 'pack', title: 'Season One', description: 'A season.', cast: [character], routes: ['reef', 'storm'] },
  }],
  [/\/me\/character$/, { character_id: 'c1' }],
  [/\/story\/chapters$/, [{ chapter_id: 'ch1', act: 1, title: 'Opening', opens_at: past, requires: null, coins: 1, points: 2, status: 'ready' }]],
  [/^GET \/story\/attempts\/resume$/, null],
  [/^GET \/story\/awakening\/pending$/, null],
  [/\/awakening\/path$/, { cleared: false, points: 0, target: 20, awakened_character_id: null, claim_available: false, claim_deadline: later, steps: [] }],
  [/\/me\/emote$/, { selected: emote, options: [emote] }],
  [/\/model$/, { model_url: null }],
  [/^POST \/story\/attempts$/, story],
  [/^POST \/story\/attempts\/\w+\/result$/, { escaped: true, first_clear: true, points: 5, coins: 6 }],
  [/\/highlight$/, null],
  [/\/share$/, { code: 'abc' }],
  [/\/attempts\/\w+\/coach/, { answer: 'Because it was safe.', citation: 'strike', evidence: null }],
  [/^POST \/coach\/ask$/, { answer: 'A Strike sends the pile.', citation: 'strike' }],
  [/^POST \/store\/daily-login$/, { reward_coins: 10, credited: false, balance: 100,
    server_time: '2026-12-07T12:00:00Z', resets_at: '2026-12-08T00:00:00Z' }],
  [/^GET \/store\/wallet$/, { coins: 100 }],
  [/^GET \/store\/catalog$/, [{ sku: 'back', label: 'Card back', slot: 'card_back', price: 60, owned: false, equipped: false, available: true }]],
  [/^GET \/seasons\/current$/, {
    season: { id: 'season', theme: 'Theme', pack_key: null }, points: 10, stars: 1,
    tiers: [{ tier: 1, points: 5, coins: 5, claimed: false }], weekly: [], bonus: [],
  }],
  [/^GET \/achievements$/, { achievements: [] }],
  [/^GET \/seasons\/rewards$/, []],
  [/\/claim$/, { credited: true }],
  [/^POST \/store\//, {}],
  [/^GET \/friends$/, [{ player: pal, status: 'incoming', online: false }]],
  [/^GET \/parties\/me$/, { id: 'party', leader_id: me.id, members: [me, pal] }],
  [/^GET \/(parties\/invites|invites\/rooms|blocks)$/, []],
  [/^GET \/seasons\/squads$/, { active_season_id: null, squads: [] }],
  [/^PUT \/friends\//, null],
  [/^GET \/matchmaking\/status$/, { status: 'idle' }],
  [/^POST \/rooms$/, room],
  [/^GET \/rooms\/r1$/, room],
  [/^PUT \/rooms\/r1\/ready$/, room],
  [/^POST \/rooms\/r1\/leave$/, null],
  [/^GET \/rooms\/r2$/, { ...room, id: 'r2', status: 'playing', game_id: 'g9' }],
  [/^GET \/chat\//, { messages: [{ id: '1-0', name: 'Pal', text: 'hello table' }], next_after: '1-0' }],
  [/\/ws-ticket$/, { ticket: 't' }],
];

/** Replaces `fetch` and `WebSocket`. Overrides are matched before the defaults. */
export function fakeBackend(overrides: Route[] = [], preparing = false) {
  const calls: string[] = [];
  let connected: Socket | undefined;
  const sockets: Socket[] = [];

  globalThis.fetch = (async (input: string, init: RequestInit = {}) => {
    const url = String(input);
    if (url === '/sample-match.json') {
      return new Response(await readFile(new URL('../../public/sample-match.json', import.meta.url), 'utf8'));
    }
    const path = url.replace('/api/v1', '');
    const method = init.method ?? 'GET';
    calls.push(method + ' ' + path + (init.body ? ' ' + String(init.body) : ''));
    const key = method + ' ' + path.split('?')[0];
    const match = [...overrides, ...routes].find(([pattern]) => pattern.test(key));
    if (!match) return Response.json({ error: { code: 'not_found', message: 'No fake for ' + key } }, { status: 404 });
    const body = match[1];
    if (body === null && method !== 'GET') return new Response(null, { status: 204 });
    const value = typeof body === 'function' ? await body() : body;
    return value instanceof Response ? value : Response.json(value);
  }) as typeof fetch;

  class Socket extends EventTarget {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSED = 3;
    readyState = 1;
    onmessage: ((event: { data: string }) => void) | null = null;
    onclose: ((event: { code: number }) => void) | null = null;
    constructor(url: string | URL, protocols: string[]) {
      super();
      connected = this;
      sockets.push(this);
      calls.push('WS ' + new URL(url).pathname + ' ' + protocols.join(','));
      setTimeout(() => this.sync(preparing), 5);
    }
    sync(prep: boolean) {
      const now = Date.now();
      this.push({
        type: 'state_sync', sequence: 1, version: 1, status: 'active', turn_deadline_ms: prep ? null : now + 45000,
        prepare_until_ms: prep ? now + 20000 : null, server_now_ms: now, outcome: null,
        view: prep ? { ...hand, turn: null, legal_moves: [] } : hand, admission: null, seats: room.seats.map((seat, index) => ({ ...seat, character_id: index ? 'yuno' : 'asta' })),
      });
    }
    push(frame: object) {
      const data = JSON.stringify(frame);
      this.onmessage?.({ data });
      this.dispatchEvent(Object.assign(new Event('message'), { data }));
    }
    send(text: string) {
      calls.push('WS send ' + text);
      const message = JSON.parse(text);
      if (message.action === 'ping') {
        setTimeout(() => this.push({ type: 'pong' }), 8);
        return;
      }
      if (message.action === 'chat' || message.action === 'emote') {
        setTimeout(() => this.push({
          type: 'feed', id: Date.now() + '-' + calls.length, seat: 0,
          kind: message.action, value: message.text ?? message.emote,
        }), 5);
        return;
      }
      setTimeout(() => this.push(message.action === 'leave'
        ? { type: 'left' }
        : { type: 'ack', request_id: message.request_id, version: 2, sequence: 2 }), 5);
    }
    close() { this.readyState = 3; }
  }
  globalThis.WebSocket = Socket as unknown as typeof WebSocket;

  return {
    calls,
    called: (text: string) => calls.some(call => call.includes(text)),
    startTurns: () => connected?.sync(false),
    publish: (frame: object) => connected?.push(frame),
    /** The link dies without a close event, as on a phone that slept. */
    drop: () => { if (connected) connected.readyState = 3; },
    /** The server closes an earlier socket, as it does when a newer one replaces it. */
    closeSocket: (index: number, code: number) => { const socket = sockets[index]; if (socket) { socket.readyState = 3; socket.onclose?.({ code }); } },
  };
}
