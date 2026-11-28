import { requestResponse } from '../../../shared/api/http';

export async function liveVoice(game: string, sequence: number, token: string, signal: AbortSignal) {
  const path = '/games/' + encodeURIComponent(game) + '/commentary/' + sequence + '/voice';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await requestResponse(path, token, undefined, 'GET', signal);
    if (response.headers.get('content-type')?.startsWith('audio/')) return response.arrayBuffer();
    const data: { status?: unknown } = await response.json();
    if (attempt === 1 || !['pending', 'queued'].some(status => status === data.status)) return undefined;
    await new Promise(resolve => window.setTimeout(resolve, 370));
    if (signal.aborted) return undefined;
  }
  return undefined;
}

export async function liveCaption(game: string, sequence: number, token: string, signal: AbortSignal): Promise<string | undefined> {
  const path = '/games/' + encodeURIComponent(game) + '/commentary/' + sequence;
  const response = await requestResponse(path, token, undefined, 'GET', signal);
  const body: { text?: unknown } = await response.json();
  return typeof body.text === 'string' ? body.text : undefined;
}
