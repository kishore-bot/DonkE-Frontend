import type { CollectionHero } from '../../domain/characterCollections';
import { getMixer, liveMixer } from './engine';
import { pauseAmbientForAudition } from './music';

const scores: Record<CollectionHero, {
  bpm: number; root: number; lead: OscillatorType; bass: OscillatorType;
  melody: readonly number[]; ground: readonly number[]; pulse: readonly number[];
}> = {
  asta: { bpm: 116, root: 146.83, lead: 'triangle', bass: 'triangle',
    melody: [0, -1, 7, 7, 10, -1, 12, 7, 0, -1, 7, 3, 10, 12, -1, 14],
    ground: [0, 0, -2, -2], pulse: [0, 3, 4, 8, 10, 12, 14] },
  yuno: { bpm: 88, root: 196, lead: 'sine', bass: 'triangle',
    melody: [14, -1, 19, -1, 21, 19, -1, 16, 14, -1, 11, 14, 23, -1, 21, -1],
    ground: [0, 4, 7, 2], pulse: [0, 8] },
  noelle: { bpm: 102, root: 164.81, lead: 'sine', bass: 'sine',
    melody: [7, 12, -1, 14, 12, 7, 9, -1, 7, 4, 7, -1, 16, 14, 12, -1],
    ground: [0, 5, -3, 2], pulse: [0, 3, 6, 8, 11, 14] },
  yami: { bpm: 81, root: 130.81, lead: 'triangle', bass: 'sine',
    melody: [-1, 0, 3, -1, 6, -1, 7, 3, -1, 0, -1, 10, 7, -1, 6, 3],
    ground: [0, -2, 0, -5], pulse: [2, 5, 8, 11, 13, 15] },
};

function tone(context: AudioContext, out: AudioNode, type: OscillatorType, hz: number, at: number,
  duration: number, amplitude: number, attack: number) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = hz;
  envelope.gain.setValueAtTime(0.0001, at);
  envelope.gain.linearRampToValueAtTime(amplitude, at + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(envelope).connect(out);
  oscillator.start(at);
  oscillator.stop(at + duration);
}

export function accentCharacterEmote(hero: CollectionHero, motion: 'resolve' | 'salute' | 'flourish' | 'strike') {
  const mix = liveMixer();
  if (!mix) return;
  const { root, lead, bass } = scores[hero];
  const pitches = { resolve: [0, 7], salute: [7, 3], flourish: [0, 5, 12], strike: [12, 0] }[motion];
  const start = mix.context.currentTime + .012;
  for (const [index, pitch] of pitches.entries()) {
    tone(mix.context, mix.effects, motion === 'strike' ? bass : lead, root * 2 ** (pitch / 12),
      start + index * .086, .25, .15, .008);
  }
}

export function auditionCharacterTheme(hero: CollectionHero, onEnd: () => void) {
  const mix = getMixer();
  if (!mix) { onEnd(); return () => {}; }
  const { context } = mix;
  const score = scores[hero];
  const gap = 60 / score.bpm;
  const length = 16 * gap + 0.35;
  const frequency = (pitch: number) => score.root * 2 ** (pitch / 12);
  let stopped = false;
  let timeout: number | undefined;
  let bus: GainNode | undefined;
  let resumeAmbient: (() => void) | undefined;

  function stop() {
    if (stopped) return;
    stopped = true;
    window.clearTimeout(timeout);
    bus?.disconnect();
    document.removeEventListener('visibilitychange', parkWhenHidden);
    resumeAmbient?.();
  }
  function end() {
    stop();
    onEnd();
  }
  function parkWhenHidden() { if (document.hidden) end(); }

  void context.resume().then(() => {
    if (stopped) return;
    resumeAmbient = pauseAmbientForAudition();
    const sample = context.createGain();
    bus = sample;
    sample.gain.value = 0.75;
    sample.connect(mix.music);
    document.addEventListener('visibilitychange', parkWhenHidden);
    const start = context.currentTime + 0.045;
    score.melody.forEach((pitch, index) => {
      const at = start + index * gap;
      if (pitch >= 0) {
        tone(context, sample, score.lead, frequency(pitch + 12), at, gap * 1.55, .12, .016);
        if (hero === 'yuno' || hero === 'noelle') {
          tone(context, sample, 'sine', frequency(pitch + 24), at, gap * 1.4, .022, .028);
        }
      }
      if (index % 4 === 0) {
        const root = score.ground[index / 4]!;
        tone(context, sample, score.bass, frequency(root - 12), at, gap * 3.5, .19, .05);
        tone(context, sample, 'sine', frequency(root + 7), at, gap * 3.7, .055, .18);
      }
      if (score.pulse.includes(index)) {
        tone(context, sample, 'sine', hero === 'asta' ? 54 : hero === 'yami' ? 145 : 270,
          at, .20, hero === 'asta' ? .27 : .08, .003);
      }
    });
    timeout = window.setTimeout(end, length * 1000);
  }).catch(end);
  return stop;
}
