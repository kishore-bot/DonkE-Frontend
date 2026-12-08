import { asset } from '../helpers/asset';
import './mana-atmosphere.css';

export type ManaCharacter = 'asta' | 'yuno' | 'noelle' | 'yami' | 'luck';

export function ManaAtmosphere({ character, portrait = false }: { character: ManaCharacter; portrait?: boolean }) {
  return <span className="mana-scene" data-character={character} aria-hidden="true">
    <span className="mana-light" />
    <span className="mana-ribbon mana-ribbon-first" />
    <span className="mana-ribbon mana-ribbon-second" />
    {portrait && <img decoding="async" className="mana-portrait" alt="" src={asset('/art/clover-' + character + '.webp')} />}
    <span className="mana-motes" />
  </span>;
}
