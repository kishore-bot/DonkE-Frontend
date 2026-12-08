import { canPerform, eventReward, signatureHero } from '../../../domain/eventEmotes';
import { characterArt, matchCharacter } from '../../table/components/MatchCharacterAvatar';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import './event-showcase.css';

const powers: Record<string, readonly [string, string]> = {
  asta: ['Anti-Magic', 'ember'], ashblade: ['Crimson flame', 'ember'],
  yuno: ['Star and wind magic', 'wind'], gale: ['Gale wind', 'wind'],
  noelle: ['Water magic', 'water'], yami: ['Dark magic', 'shadow'],
  luck: ['Lightning magic', 'storm'], stormscribe: ['Tempest magic', 'storm'],
  nacht: ['Shadow magic', 'shadow'], finral: ['Spatial magic', 'arcane'], magna: ['Fire magic', 'ember'],
  gauche: ['Mirror magic', 'crystal'], vanessa: ['Thread magic', 'thread'], charmy: ['Cotton magic', 'wind'],
  gordon: ['Poison magic', 'shadow'], grey: ['Transmutation magic', 'crystal'], zora: ['Ash magic', 'ember'],
  henry: ['Recombination magic', 'crystal'], secre: ['Sealing magic', 'arcane'], mimosa: ['Plant magic', 'leaf'],
  william: ['World Tree magic', 'leaf'], langris: ['Spatial magic', 'arcane'], klaus: ['Steel magic', 'crystal'],
  shiren: ['Stone magic', 'crystal'], hamon: ['Glass magic', 'crystal'], alecdora: ['Sand magic', 'sand'],
  letoile: ['Compass magic', 'arcane'], david: ['Dice magic', 'arcane'], julius: ['Time magic', 'storm'],
  sekke: ['Bronze magic', 'sand'],
};

export function EventShowcase({ id, name, sku, player }: {
  id?: string | null; name: string; sku: string; player?: string;
}) {
  const event = eventReward(sku);
  if (!event || !canPerform(sku, id)) return null;
  const [ability, element] = powers[id ?? ''] ?? ['Mana surge', 'arcane'];
  const art = id && characterArt(id);
  return <div className="event-showcase" data-hero={id} data-signature={signatureHero(sku) ? true : undefined} data-costume={event.style} data-element={element} role="status">
    <span className="event-portrait" aria-hidden="true">
      {art ? <img decoding="async" src={art} alt="" /> : <CloverIcon name={matchCharacter(id)?.mark ?? 'character'} />}
      <i className="event-costume" /><i className="event-clasp" />
    </span>
    <span className="event-caption">{player && <small>{player}</small>}
      <strong>{name}</strong><span>{event.title} · {ability}</span></span>
    <i className="event-spell" aria-hidden="true" /><i className="event-sparks" aria-hidden="true" />
  </div>;
}
