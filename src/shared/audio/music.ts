import { asset } from '../helpers/asset';
import { getMixer, liveMixer, onAudioUnlocked, type Mixer } from './engine';
import { musicTracks } from './musicTracks';
import { loadSample, startLoop, type Loop } from './samples';
import { lightNetwork } from '../helpers/network';

/**
 * Original background music, composed in code: a heroic D-minor loop
 * (Dm, B♭, F, C) with pad, bass, a plucked pentatonic line and drums. Nothing
 * is downloaded. `intensity` adds layers as a match tightens. A licensed
 * recording listed in musicTracks.ts plays instead when present.
 */
export type MusicScene = 'home' | 'table' | 'off';

const BPM = 96;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const LOOKAHEAD = 0.35;
const D3 = 146.83;
const freq = (semitones: number) => D3 * 2 ** (semitones / 12);
// Chord roots in semitones above D3, two bars each.
const PROGRESSION = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]];
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
// A fixed melody contour (scale steps, -1 = rest) per two bars, varied by chord.
const PLUCK = [4, -1, 5, 6, -1, 5, 4, 2, 3, -1, 4, 5, 7, -1, 6, 4];

let scene: MusicScene = 'off';
let intensity = 0;
let timer: number | undefined;
let nextStep = 0;
let step = 0;
let sceneGain: GainNode | undefined;
let recording: { scene: MusicScene; element: HTMLAudioElement; node: MediaElementAudioSourceNode } | undefined;
let audition: symbol | undefined;
// The pack's menu theme (home) and battle ambience (table): seamless buffer loops that cross-fade with the synth score.
let menuLoop: Loop | undefined;
let menuPending = false;
let ambience: Loop | undefined;
const MENU_FADE = 1.6;

function note(mix: Mixer, out: AudioNode, { type, at, length, level, hz, attack = 0.01, release = length, filter }: {
  type: OscillatorType; at: number; length: number; level: number; hz: number; attack?: number; release?: number; filter?: number;
}) {
  const { context } = mix;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(level, at + attack);
  gain.gain.setTargetAtTime(0.0001, at + Math.max(attack, length - release / 3), release / 4);
  let tail: AudioNode = gain;
  if (filter) {
    const lowpass = context.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = filter;
    gain.connect(lowpass);
    tail = lowpass;
  }
  osc.connect(gain);
  tail.connect(out);
  osc.start(at);
  osc.stop(at + length + release);
}

function drum(mix: Mixer, out: AudioNode, at: number, kind: 'kick' | 'hat' | 'taiko') {
  const { context } = mix;
  if (kind === 'hat') {
    const source = context.createBufferSource();
    const buffer = context.createBuffer(1, context.sampleRate * 0.05, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    source.buffer = buffer;
    const high = context.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 7000;
    const gain = context.createGain();
    gain.gain.value = 0.05;
    source.connect(high).connect(gain).connect(out);
    source.start(at);
    return;
  }
  const osc = context.createOscillator();
  const gain = context.createGain();
  const [from, to, level, length] = kind === 'kick' ? [120, 45, 0.5, 0.28] : [90, 60, 0.45, 0.5];
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.6);
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** Schedules one sixteenth-note step. Each step is a handful of nodes. */
function schedule(mix: Mixer, out: AudioNode, at: number, index: number) {
  const sixteenth = index % 16;
  const chord = PROGRESSION[Math.floor(index / 32) % PROGRESSION.length]!;
  const root = chord[0]!;
  const table = scene === 'table';
  if (index % 32 === 0) {
    // Pad: three soft, slightly detuned voices across two bars.
    for (const [i, tone] of chord.entries()) {
      for (const detune of [-0.08, 0.08]) {
        note(mix, out, { type: 'sawtooth', at, length: BAR * 2, level: 0.028 - i * 0.004, hz: freq(tone + 12 + detune), attack: 0.9, release: 1.2, filter: table ? 1300 : 900 });
      }
    }
  }
  if (sixteenth === 0 || sixteenth === 8 || (table && sixteenth === 14)) {
    note(mix, out, { type: 'triangle', at, length: BEAT * (sixteenth === 14 ? 0.4 : 1.6), level: 0.16, hz: freq(root - 12), attack: 0.01, release: 0.25 });
  }
  if (table || intensity > 0) {
    const pick = PLUCK[(index + (root & 3)) % PLUCK.length]!;
    if (pick >= 0 && sixteenth % 2 === 0) {
      const tone = SCALE[(pick + (chord[1]! > 0 ? 1 : 0)) % SCALE.length]!;
      note(mix, out, { type: 'triangle', at, length: BEAT * 0.45, level: 0.05 + intensity * 0.01, hz: freq(tone + 12), attack: 0.005, release: 0.3 });
    }
  }
  if (table) {
    if (sixteenth === 0 || sixteenth === 8) drum(mix, out, at, 'kick');
    if (intensity >= 1 && sixteenth % 4 === 2) drum(mix, out, at, 'hat');
    if (intensity >= 2 && (sixteenth === 6 || sixteenth === 11)) drum(mix, out, at, 'taiko');
  }
}

function tick() {
  const mix = liveMixer();
  if (!mix || !sceneGain) return;
  const now = mix.context.currentTime;
  if (nextStep < now) nextStep = now + 0.05;
  while (nextStep < now + LOOKAHEAD) {
    schedule(mix, sceneGain, nextStep, step++);
    nextStep += BEAT / 4;
  }
}

function stopSynth(mix: Mixer | undefined) {
  window.clearInterval(timer);
  timer = undefined;
  if (sceneGain && mix) {
    const old = sceneGain;
    old.gain.setTargetAtTime(0.0001, mix.context.currentTime, 0.4);
    window.setTimeout(() => old.disconnect(), 2500);
  }
  sceneGain = undefined;
}

function stopRecording() {
  if (!recording) return;
  recording.element.pause();
  recording.node.disconnect();
  recording = undefined;
}

function stopLoops() {
  menuLoop?.stop(MENU_FADE);
  menuLoop = undefined;
  menuPending = false;
  ambience?.stop(MENU_FADE);
  ambience = undefined;
}

/** The pack's menu theme on the music bus; the synth score covers a browser that cannot play it. */
function startMenuLoop() {
  if (menuLoop || menuPending) return;
  menuPending = true;
  void loadSample('music-menu-loop').then(buffer => {
    if (!menuPending) return;
    menuPending = false;
    const mix = liveMixer();
    if (scene !== 'home' || audition || !mix || menuLoop) return;
    if (buffer) menuLoop = startLoop(mix, 'music-menu-loop', mix.music, 1, MENU_FADE);
    if (!menuLoop) startSynth(mix);
  });
}

/** Quiet battle ambience under the table's score, on the effects bus. */
function startAmbience() {
  if (ambience) return;
  void loadSample('ambience-battle').then(() => {
    const mix = liveMixer();
    if (scene !== 'table' || audition || !mix || ambience) return;
    ambience = startLoop(mix, 'ambience-battle', mix.effects, 0.16, MENU_FADE);
  });
}

function start() {
  const mix = getMixer();
  if (!mix || scene === 'off' || audition || document.hidden) return;
  const track = musicTracks[scene];
  if (track) {
    if (recording?.scene === scene) { void recording.element.play().catch(() => {}); return; }
    stopRecording();
    const element = new Audio(asset(track));
    element.loop = true;
    element.crossOrigin = 'anonymous';
    const node = mix.context.createMediaElementSource(element);
    node.connect(mix.music);
    recording = { scene, element, node };
    void element.play().catch(() => {});
    return;
  }
  if (scene === 'table') startAmbience();
  if (scene === 'home' && !lightNetwork()) { startMenuLoop(); return; }
  startSynth(mix);
}

function startSynth(mix: Mixer) {
  if (timer !== undefined) return;
  sceneGain = mix.context.createGain();
  sceneGain.gain.setValueAtTime(0.0001, mix.context.currentTime);
  sceneGain.gain.setTargetAtTime(1, mix.context.currentTime, 0.8);
  sceneGain.connect(mix.music);
  step = 0;
  nextStep = 0;
  timer = window.setInterval(tick, 100);
  tick();
}

/** Chooses what plays. Calling it again with the same scene keeps the music going. */
export function setMusicScene(next: MusicScene) {
  if (next === scene) return;
  const mix = getMixer();
  scene = next;
  stopSynth(mix);
  stopRecording();
  stopLoops();
  if (next !== 'off') onAudioUnlocked(start);
}

/** Clear the score while a player listens to one character’s music sample. */
export function pauseAmbientForAudition() {
  const ticket = Symbol();
  audition = ticket;
  stopSynth(getMixer());
  stopRecording();
  stopLoops();
  return () => {
    if (audition !== ticket) return;
    audition = undefined;
    if (scene !== 'off') onAudioUnlocked(start);
  };
}

/** 0 calm … 3 tense. Adds drums and a busier line without restarting. */
export function setMusicIntensity(level: number) {
  intensity = Math.max(0, Math.min(3, Math.round(level)));
}

// The synth keeps no timers while the page is hidden; it resumes on return.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearInterval(timer);
      timer = undefined;
      recording?.element.pause();
    } else if (scene !== 'off' && !audition) {
      if (recording) void recording.element.play().catch(() => {});
      else if (sceneGain && timer === undefined) { timer = window.setInterval(tick, 100); nextStep = 0; }
      else if (!sceneGain) onAudioUnlocked(start);
    }
  });
}
