import type { Card } from '../../../domain/match';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { CardFace } from './CardFace';

export function PlayingCard({ card, label, skin, selected = false, playable = true, onPress }: {
  card: Card; label: string; skin?: string; selected?: boolean; playable?: boolean; onPress?: () => void;
}) {
  return <ExpressivePressable className={playable ? 'arena-card can-play' : 'arena-card'} onPress={onPress} label={label}
    pressed={selected} disabled={!playable || !onPress} feedback="tap" sound="card" scaleTo={0.93}>
    <CardFace card={card} skin={skin} glass />
  </ExpressivePressable>;
}
