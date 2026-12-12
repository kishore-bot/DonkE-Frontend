import { useEffect, useRef } from 'react';
import { requestResponse } from '../../../shared/api/http';
import { duckMusic, liveMixer } from '../../../shared/audio/engine';
import { feel } from '../../../shared/feedback/preferences';
import type { PresentedEvent } from './useMatchEvents';

/** Moments worth a spoken line. Plain card plays are not. */
const spoken = new Set(['vettu', 'player_escaped', 'turn_timed_out', 'seat_taken_over', 'game_finished']);
const WAIT_MS = 1600;

/** A clip as audio bytes, or nothing when voice is off, still being made, or too slow. */
async function clip(game: string, sequence: number, token: string, signal: AbortSignal) {
  const path = '/games/' + encodeURIComponent(game) + '/commentary/' + sequence + '/voice';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await requestResponse(path, token);
    if (signal.aborted) return undefined;
    if (response.headers.get('content-type')?.startsWith('audio/')) return response.arrayBuffer();
    const body: { status?: unknown } = await response.json().catch(() => ({}));
    if (attempt === 1 || body.status !== 'pending') return undefined;
    await new Promise(resolve => window.setTimeout(resolve, 400));
  }
  return undefined;
}

/**
 * The AI commentator at a live table. When a strike, an escape or the end is
 * shown, the server's commentary line (spoken with the player's saved voice) is
 * fetched and played on the app's voice channel, over ducked music. The first
 * lines were lost when the old LiveCommentary component was removed. A clip that
 * is not ready within a moment is skipped, so speech never lags the table.
 * Lines are said one at a time; the announcer's short lines remain the fallback.
 */
export function useCommentaryVoice(game: string, token: string, current: PresentedEvent | undefined) {
  const said = useRef(new Set<string>());
  const playing = useRef(false);
  useEffect(() => {
    if (!current || !spoken.has(current.event.event) || !feel().voice) return;
    const key = String(current.sequence);
    if (said.current.has(key) || playing.current) return;
    said.current.add(key);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), WAIT_MS);
    playing.current = true;
    void (async () => {
      try {
        const bytes = await clip(game, current.sequence, token, controller.signal);
        const mix = liveMixer();
        if (!bytes || !mix || controller.signal.aborted) return;
        const buffer = await mix.context.decodeAudioData(bytes);
        const source = mix.context.createBufferSource();
        source.buffer = buffer;
        source.connect(mix.voice);
        duckMusic(buffer.duration + 0.2);
        await new Promise<void>(resolve => { source.onended = () => resolve(); source.start(); });
      } catch { /* Voice is optional: a failed clip leaves the table silent, never broken. */ }
      finally { window.clearTimeout(timer); playing.current = false; }
    })();
  }, [current, game, token]);
}
