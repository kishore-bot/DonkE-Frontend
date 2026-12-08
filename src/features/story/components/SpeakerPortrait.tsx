import { asset } from '../../../shared/helpers/asset';

const art: Record<string, string> = { Asta: 'asta', Yuno: 'yuno', Noelle: 'noelle', Yami: 'yami', Luck: 'luck' };

/** The speaker's artwork, or their initial while no artwork exists. */
export function SpeakerPortrait({ name }: { name: string }) {
  const file = art[name];
  return <span className="speaker-portrait" aria-hidden="true" data-speaker={name}>
    {file ? <img decoding="async" src={asset('/art/clover-' + file + '.webp')} alt="" /> : <b>{name.charAt(0)}</b>}
  </span>;
}
