import { useState } from 'react';
import { setTouchSoundEnabled, touchSoundAvailable, touchSoundEnabled } from '../../../shared/audio/touchSound';

export function TouchSoundSettings() {
  const [enabled, setEnabled] = useState(() => touchSoundAvailable && touchSoundEnabled());
  const [error, setError] = useState(false);

  return <section className="clover-panel" aria-labelledby="touch-sounds-title">
    <h2 id="touch-sounds-title">Touch sounds</h2>
    <label className="touch-sound-setting" data-touch-sound="off">
      <span>Play sound effects for controls</span>
      <input type="checkbox" role="switch" checked={enabled} disabled={!touchSoundAvailable}
        aria-describedby={touchSoundAvailable ? undefined : 'touch-sounds-unavailable'}
        onChange={event => {
          const saved = setTouchSoundEnabled(event.currentTarget.checked);
          setError(!saved);
          if (saved) setEnabled(event.currentTarget.checked);
        }} />
    </label>
    {!touchSoundAvailable && <p id="touch-sounds-unavailable">Sound pack required.</p>}
    {error && <p role="status">Could not save your sound preference.</p>}
  </section>;
}
