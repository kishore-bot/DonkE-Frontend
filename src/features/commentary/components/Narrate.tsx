import { useEffect, useState } from 'react';
import type { MatchEvent } from '../../../domain/match';
import { eventLabel } from '../../table/helpers/eventLabel';

export function Narrate({ moment, showCaption = true }: { moment?: MatchEvent; showCaption?: boolean }) {
  const [status, setStatus] = useState('');
  useEffect(() => {
    setStatus('');
    return () => { window.speechSynthesis?.cancel(); };
  }, [moment]);

  if (!moment || !['vettu', 'player_escaped', 'game_finished'].includes(moment.event)) return null;
  const kind = moment.event;
  const caption = kind === 'game_finished' ? 'The match is over.' : eventLabel(moment);
  const seat = (moment.receiver ?? moment.seat ?? 0) + 1;
  const japanese = kind === 'vettu' ? 'ストライク！席' + seat + 'がカードを' + (moment.pile?.length ?? 0) + '枚引き取りました。'
    : kind === 'player_escaped' ? '席' + seat + 'が上がりました。' : '対戦終了です。';

  function play() {
    const speech = window.speechSynthesis;
    const voices = speech?.getVoices() ?? [];
    const voice = ['en', 'ja'].map(language =>
      voices.find(candidate => candidate.lang.toLowerCase().split('-')[0] === language)
    ).find(Boolean);
    if (!voice) {
      setStatus('Audio is unavailable on this device.');
      return;
    }
    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(voice.lang.toLowerCase().startsWith('ja') ? japanese : caption);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.onerror = () => setStatus('Audio is unavailable on this device.');
    setStatus('');
    speech.speak(utterance);
  }

  return <section className="narration">
    {showCaption && <p>{caption}</p>}
    <button onClick={play}>Play commentary</button>
    {status && <p role="status">{status}</p>}
  </section>;
}
