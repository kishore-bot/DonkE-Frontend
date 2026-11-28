import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { liveCaption, liveVoice } from '../api/liveVoice';

type Cue = { sequence: number; kind: string; caption: string; serverVoice: boolean };
const spoken = new Set(['vettu', 'player_escaped', 'turn_timed_out', 'seat_taken_over', 'persona_line', 'game_finished']);

async function withTimeout<T>(parent: AbortSignal, milliseconds: number, run: (signal: AbortSignal) => Promise<T>) {
  const request = new AbortController();
  const abort = () => request.abort();
  if (parent.aborted) abort();
  parent.addEventListener('abort', abort, { once: true });
  const timer = window.setTimeout(abort, milliseconds);
  try {
    return await run(request.signal);
  } finally {
    window.clearTimeout(timer);
    parent.removeEventListener('abort', abort);
  }
}

function speak(text: string, language: string, signal: AbortSignal) {
  const speech = window.speechSynthesis;
  if (!speech || !window.SpeechSynthesisUtterance || signal.aborted) return Promise.resolve(false);
  return new Promise<boolean>(resolve => {
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.voice = speech.getVoices().find(voice => voice.lang.split('-')[0] === language) ?? null;
    function done(success: boolean) {
      window.clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      resolve(success);
    }
    const abort = () => { speech.cancel(); done(false); };
    const timer = window.setTimeout(abort, 5500);
    utterance.onend = () => done(true);
    utterance.onerror = () => done(false);
    signal.addEventListener('abort', abort, { once: true });
    try { speech.speak(utterance); }
    catch { done(false); }
  });
}

function cardSound(context?: AudioContext) {
  if (context?.state !== 'running') return;
  const tone = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(270, now);
  tone.frequency.exponentialRampToValueAtTime(100, now + 0.07);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  tone.connect(gain).connect(context.destination);
  tone.start(now);
  tone.stop(now + 0.08);
}

export function LiveCommentary({ game, token, language = 'en', cue, initiallyEnabled, onPreference }: {
  game: string; token: string; language?: string; cue?: Cue; initiallyEnabled: boolean; onPreference: (enabled: boolean) => void;
}) {
  const [enabled, setEnabled] = useState(initiallyEnabled);
  const [started, setStarted] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const audio = useRef<AudioContext | undefined>(undefined);
  const session = useRef<AbortController | undefined>(undefined);
  const queue = useRef<Cue[]>([]);
  const playing = useRef<AbortController | undefined>(undefined);
  const track = useRef<AudioBufferSourceNode | undefined>(undefined);
  const clips = useRef(new Set<number>());

  function stop() {
    session.current?.abort();
    session.current = undefined;
    queue.current = [];
    track.current?.stop();
    track.current = undefined;
  }

  useEffect(() => () => {
    stop();
    void audio.current?.close().catch(() => undefined);
  }, []);

  function startPlayback() {
    if (session.current) return;
    session.current = new AbortController();
    setStarted(true);
    setUnavailable(false);
    if (typeof AudioContext === 'function') {
      try {
        audio.current ??= new AudioContext();
        void audio.current.resume().catch(() => setUnavailable(true));
      } catch { /* Device speech can still work without Web Audio. */ }
    }
  }

  useEffect(() => {
    if (!enabled || started) return;
    const unlock = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('[data-commentary-toggle]')) return;
      startPlayback();
    };
    window.addEventListener('click', unlock, true);
    return () => window.removeEventListener('click', unlock, true);
  }, [enabled, started]);

  const dropCue = useEffectEvent(async (next: Cue) => {
    const playback = session.current;
    if (!playback || !enabled) return;
    if (next.kind === 'card_played') {
      cardSound(audio.current);
      return;
    }
    if (!spoken.has(next.kind)) return;
    queue.current = [...queue.current.slice(-5), next];
    if (playing.current === playback) return;
    playing.current = playback;
    const { signal } = playback;
    try {
      while (queue.current.length && !signal.aborted) {
        const item = queue.current.shift()!;
        const context = audio.current;
        let text = item.caption;
        let voiceLanguage = 'en';
        if (item.serverVoice && !clips.current.has(item.sequence)) {
          clips.current.add(item.sequence);
          try {
            const clip = await withTimeout(signal, 1400, request => liveVoice(game, item.sequence, token, request));
            if (clip && context?.state === 'running' && !signal.aborted) {
              const buffer = await context.decodeAudioData(clip);
              if (signal.aborted) return;
              await new Promise<void>(resolve => {
                const source = context.createBufferSource();
                track.current = source;
                source.buffer = buffer;
                source.connect(context.destination);
                source.onended = () => {
                  if (track.current === source) track.current = undefined;
                  resolve();
                };
                source.start();
              });
              if (!signal.aborted) setUnavailable(false);
              continue;
            }
          } catch { /* A late, disabled, or unavailable clip falls back to speech. */ }
          if (language !== 'en' && !signal.aborted) {
            try {
              const local = await withTimeout(signal, 650, request => liveCaption(game, item.sequence, token, request));
              if (local) { text = local; voiceLanguage = language; }
            } catch { /* Keep the immediate event caption if translation is unavailable. */ }
          }
        }
        if (!signal.aborted) {
          const heard = await speak(text, voiceLanguage, signal);
          if (!signal.aborted) setUnavailable(!heard);
        }
      }
    } finally {
      if (playing.current === playback) playing.current = undefined;
    }
  });

  const last = useRef('');
  useEffect(() => {
    if (!cue || cue.caption === '') return;
    const key = cue.sequence + ':' + cue.kind + ':' + cue.caption;
    if (last.current === key) return;
    last.current = key;
    void dropCue(cue);
  }, [cue]);

  return <div className="audio-controls">
    <button type="button" data-commentary-toggle aria-pressed={enabled} onClick={() => {
      if (enabled && !started) {
        startPlayback();
        return;
      }
      if (enabled) {
        stop();
        setStarted(false);
      } else {
        startPlayback();
      }
      setEnabled(!enabled);
      onPreference(!enabled);
    }}>{enabled && !started ? 'Resume commentary' : enabled ? 'Commentary on' : 'Commentary off'}</button>
    {enabled && unavailable && <small>Audio unavailable · captions on</small>}
  </div>;
}
