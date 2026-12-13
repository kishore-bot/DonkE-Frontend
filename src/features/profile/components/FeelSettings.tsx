import { useState } from 'react';
import { cue } from '../../../shared/feedback/cues';
import { setFeel, useFeel, type Feel } from '../../../shared/feedback/preferences';

const switches: { key: 'effects' | 'music' | 'voice' | 'haptics'; label: string; hint: string }[] = [
  { key: 'effects', label: 'Sound effects', hint: 'Cards, strikes, chimes and controls' },
  { key: 'music', label: 'Music', hint: 'An original score that rises as the match tightens' },
  { key: 'voice', label: 'Announcer', hint: 'Call-outs for strikes, escapes and the Donkey' },
  { key: 'haptics', label: 'Vibration', hint: 'Taps and table moments, on supported phones' },
];
const speeds: Feel['speed'][] = [1, 1.5, 2];

/** Sound, music, announcer, vibration and move speed, in one panel. */
export function FeelSettings() {
  const feel = useFeel();
  const [error, setError] = useState(false);
  const vibrates = typeof navigator !== 'undefined' && 'vibrate' in navigator;
  const save = (change: Partial<Feel>) => setError(!setFeel(change));

  return <section className="clover-panel feel-settings" aria-labelledby="feel-title">
    <h2 id="feel-title">Sound &amp; feel</h2>
    {switches.map(({ key, label, hint }) => {
      const unsupported = key === 'haptics' && !vibrates;
      return <label key={key} className="feel-setting" data-touch-sound="off">
        <span><strong>{label}</strong><small>{unsupported ? 'Not supported on this device' : hint}</small></span>
        <input type="checkbox" role="switch" checked={feel[key] && !unsupported} disabled={unsupported}
          onChange={event => {
            const on = event.currentTarget.checked;
            save({ [key]: on });
            if (on && key === 'effects') cue('your-turn', { silent: true });
            if (on && key === 'haptics') cue('play-card', { silent: true });
          }} />
      </label>;
    })}
    <fieldset className="feel-speed">
      <legend>Voice language</legend>
      <div role="group" aria-label="Voice language">
        {(['en', 'ja'] as const).map(voiceLang => <button key={voiceLang} type="button" className="clover-button" aria-pressed={feel.voiceLang === voiceLang}
          onClick={() => save({ voiceLang })}>{voiceLang === 'en' ? 'English' : 'Japanese'}</button>)}
      </div>
      <small>The language of the character voice lines.</small>
    </fieldset>
    <label className="feel-setting feel-volume" data-touch-sound="off">
      <span><strong>Volume</strong><small>{Math.round(feel.volume * 100)}%</small></span>
      <input type="range" min={0} max={100} step={5} value={Math.round(feel.volume * 100)}
        onChange={event => save({ volume: Number(event.currentTarget.value) / 100 })} />
    </label>
    <fieldset className="feel-speed">
      <legend>Move speed</legend>
      <div role="group" aria-label="Move speed">
        {speeds.map(speed => <button key={speed} type="button" className="clover-button" aria-pressed={feel.speed === speed}
          onClick={() => save({ speed })}>{speed}×</button>)}
      </div>
      <small>How quickly other players’ moves are shown.</small>
    </fieldset>
    {error && <p role="status">Could not save your settings on this device.</p>}
  </section>;
}
