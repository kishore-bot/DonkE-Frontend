import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { speak } from '../../../shared/audio/announcer';
import { emoteMoment, emoteVoiceDue, type Spot } from '../helpers/stage';
import '../styles/stadium.css';

let lastVoice = -Infinity;

/**
 * An emote as an action: the sender's character pops out of their seat (a
 * bounce and a shake, about 1.2 s) with the emote beside it, and says a short
 * line in the saved voice language. The emote's own sound plays with the
 * bubble (TableReaction). The voice is skipped when muted (`speak` checks),
 * and comes at most every few seconds so emote spam is not speech spam.
 */
export function EmoteAction({ id, sku, seat, spot, art, own, children }: {
  id: string; sku: string; seat: number; spot: Spot; art?: string; own: boolean; children: ReactNode;
}) {
  useEffect(() => {
    const now = performance.now();
    if (!emoteVoiceDue(now, lastVoice)) return;
    lastVoice = now;
    speak(emoteMoment(sku));
  }, [id, sku]);
  return <div className="st-emote" data-own={own} data-seat={seat} data-side={spot.x < 50 ? 'right' : 'left'}
    style={{ '--x': spot.x + '%', '--y': spot.y + '%' } as CSSProperties}>
    {art && <span className="st-emote-hero" aria-hidden="true"><img src={art} alt="" decoding="async" /></span>}
    <div className="st-emote-bubble">{children}</div>
  </div>;
}
