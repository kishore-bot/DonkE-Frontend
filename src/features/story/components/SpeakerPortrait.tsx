import { asset } from '../../../shared/helpers/asset';
import { rivalPortrait } from '../content/royalTrials';

const art: Record<string, string> = { Asta: 'asta', Yuno: 'yuno', Noelle: 'noelle', Yami: 'yami', Luck: 'luck' };

/** The speaker's artwork, or their initial while no artwork exists. */
export function SpeakerPortrait({ name }: { name: string }) {
  const file = art[name];
  const src = file ? asset('/art/clover-' + file + '.webp') : rivalPortrait(name);
  return <span className="speaker-portrait" aria-hidden="true" data-speaker={name}>
    {src ? <img decoding="async" src={src} alt="" /> : <b>{name.charAt(0)}</b>}
  </span>;
}
