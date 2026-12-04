import { useEffect, useRef, useState } from 'react';
import { asset } from '../../../shared/helpers/asset';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';

export function AstaVoice({ clip }: { clip: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, []);

  return <div className="campaign-voice">
    <ExpressivePressable className="clover-button clover-quiet campaign-media-action" feedback="tap" sound="off" onPress={() => {
      const player = audio.current;
      if (!player) return;
      if (player.paused) {
        setFailed(false);
        void player.play().catch(() => setFailed(true));
      } else {
        player.pause();
        player.currentTime = 0;
      }
    }}>{playing ? 'Stop Asta’s voice' : 'Play Asta’s voice'}</ExpressivePressable>
    <audio ref={audio} src={asset('/audio/asta/' + clip + '.wav')} preload="none"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onError={() => { setFailed(true); setPlaying(false); }} />
    {failed && <small role="status">Asta’s voice clip is unavailable.</small>}
  </div>;
}
