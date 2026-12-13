import { useSyncExternalStore } from 'react';

/** How the game sounds and feels. Kept on this device only. */
export type Feel = {
  /** Synthesized sound effects for controls and table moments. */
  effects: boolean;
  music: boolean;
  /** The announcer's call-outs at the table. */
  voice: boolean;
  haptics: boolean;
  /** The language of the character voice lines. */
  voiceLang: 'en' | 'ja';
  /** Master volume, 0 to 1. */
  volume: number;
  /** How fast other players' moves are shown. */
  speed: 1 | 1.5 | 2;
};

const KEY = 'donke.feel';
export const defaultFeel: Feel = { effects: true, music: true, voice: true, haptics: true, voiceLang: 'en', volume: 0.8, speed: 1 };
const speeds = new Set([1, 1.5, 2]);

let raw: string | null | undefined;
let snapshot: Feel = defaultFeel;
const listeners = new Set<() => void>();

function parse(text: string | null): Feel {
  if (!text) return defaultFeel;
  try {
    const value = JSON.parse(text) as Partial<Record<keyof Feel, unknown>>;
    const flag = (key: 'effects' | 'music' | 'voice' | 'haptics') =>
      typeof value[key] === 'boolean' ? value[key] as boolean : defaultFeel[key];
    const volume = typeof value.volume === 'number' && value.volume >= 0 && value.volume <= 1 ? value.volume : defaultFeel.volume;
    const speed = speeds.has(value.speed as number) ? value.speed as Feel['speed'] : defaultFeel.speed;
    const voiceLang = value.voiceLang === 'ja' ? 'ja' : 'en';
    return { effects: flag('effects'), music: flag('music'), voice: flag('voice'), haptics: flag('haptics'), voiceLang, volume, speed };
  } catch {
    return defaultFeel;
  }
}

/** The current settings. Stable between changes, as useSyncExternalStore needs. */
export function feel(): Feel {
  let text: string | null = null;
  try { text = localStorage.getItem(KEY); } catch { /* storage blocked: defaults */ }
  if (text !== raw) {
    raw = text;
    snapshot = parse(text);
  }
  return snapshot;
}

/** Saves a change. Returns false when this browser refuses to store it. */
export function setFeel(change: Partial<Feel>): boolean {
  const next = { ...feel(), ...change };
  let saved = true;
  try { localStorage.setItem(KEY, JSON.stringify(next)); }
  catch { saved = false; }
  raw = saved ? JSON.stringify(next) : raw;
  snapshot = next;
  for (const listener of listeners) listener();
  return saved;
}

export function subscribeFeel(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useFeel() {
  return useSyncExternalStore(subscribeFeel, feel, feel);
}
