import type { CSSProperties } from 'react';
import { Block } from '../../../shared/ui/Block';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { Text } from '../../../shared/ui/Text';

export function PlayingCard({ rank, suit, label, selected = false, playable = true, onPress }: {
  rank: string;
  suit: string;
  label: string;
  selected?: boolean;
  playable?: boolean;
  onPress?: () => void;
}) {
  const isRed = suit === '♥' || suit === '♦';
  const suitColor = isRed ? '#D92638' : '#16161D';

  return (
    <ExpressivePressable
      onPress={onPress}
      label={label}
      pressed={selected}
      disabled={!playable || !onPress}
      scaleTo={0.93}
    >
      <Block
        style={[
          styles.playingCard,
          {
            borderColor: selected ? '#F59E0B' : playable ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.2)',
            transform: selected ? 'translateY(-14px)' : undefined,
            opacity: playable ? 1 : 0.48,
          },
        ]}
      >
        <Text style={[styles.cardRank, { color: suitColor }]}>{rank}</Text>
        <Text style={[styles.cardSuitCenter, { color: suitColor }]}>{suit}</Text>
        <Text style={[styles.cardRank, { color: suitColor, alignSelf: 'flex-end' }]}>{rank}</Text>
      </Block>
    </ExpressivePressable>
  );
}

const styles = {
  playingCard: {
    width: 62,
    height: 92,
    borderRadius: 14,
    backgroundColor: '#FAF7F0',
    padding: 6,
    justifyContent: 'space-between',
    borderWidth: 2,
    boxShadow: '0 6px 8px #0006',
  },
  cardRank: { fontSize: 13, fontWeight: '900', lineHeight: '15px' },
  cardSuitCenter: { fontSize: 24, textAlign: 'center' },
} satisfies Record<string, CSSProperties>;
