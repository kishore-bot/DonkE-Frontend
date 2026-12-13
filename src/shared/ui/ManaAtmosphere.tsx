import { asset } from '../helpers/asset';
import './mana-atmosphere.css';

export type ManaCharacter = 'asta' | 'yuno' | 'noelle' | 'yami' | 'luck';

/** `art` replaces the character's own illustration (for the free heroes, who have none here). */
export function ManaAtmosphere({ character, portrait = false, art }: { character: ManaCharacter; portrait?: boolean; art?: string }) {
  return <span className="mana-scene" data-character={character} aria-hidden="true">
    <span className="mana-light" />
    <span className="mana-ribbon mana-ribbon-first" />
    <span className="mana-ribbon mana-ribbon-second" />
    {portrait && <img decoding="async" className="mana-portrait" data-art={art ? 'custom' : undefined} alt="" src={art ?? asset('/art/clover-' + character + '.webp')} />}
    <span className="mana-motes" />
  </span>;
}
