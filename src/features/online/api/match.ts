import { request } from '../../../shared/api/http';

/** Browsers open the match socket with a single-use ticket instead of the token. */
export async function openSocket(token: string, gameId: string, after: number) {
  const path = '/games/' + gameId;
  const { ticket } = await request<{ticket: string}>(path + '/ws-ticket', token, {});
  const url = new URL('/api/v1' + path + '/ws', location.origin);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('after_sequence', String(after));
  return new WebSocket(url, ['donke.v1', 'ticket.' + ticket]);
}
