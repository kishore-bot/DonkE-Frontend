import { Block, Text, mergeStyles } from './WebLayout';
import { LinearGradient } from './LinearGradient';

export function ExpressivePressable({
  children,
  onPress,
  style,
  containerStyle,
  label,
  pressed,
  disabled = false,
  scaleTo = 0.96,
}) {
  return (
    <button type="button" className="approved-pressable" aria-label={label} aria-pressed={pressed}
      style={{ ...mergeStyles(containerStyle), '--press-scale': scaleTo }}
      onClick={onPress} disabled={disabled}>
      <span className="approved-pressable-content" style={mergeStyles(style)}>{children}</span>
    </button>
  );
}

export function CredGlassCard({ theme, children, style, highlighted = false }) {
  return (
    <Block
      style={[
        styles.credCard,
        {
          backgroundColor: theme.bgElevated,
          borderColor: highlighted ? theme.accent : theme.glassBorder,
          boxShadow: '0 8px 15px ' + (highlighted ? theme.accentSoft : '#0006'),
        },
        style,
      ]}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.0)']}
        style={{ position: 'absolute', inset: 0 }}
        pointerEvents="none"
      />
      {children}
    </Block>
  );
}

export function NeoRecessedWell({ theme, children, style }) {
  return (
    <Block
      style={[
        styles.recessedWell,
        {
          backgroundColor: theme.bgRecessed,
          borderColor: 'rgba(255,255,255,0.06)',
        },
        style,
      ]}
    >
      {children}
    </Block>
  );
}

export function CredActionButton({
  theme,
  title,
  subtitle,
  badge,
  onPress,
  primary = true,
  disabled = false,
  rightIcon = '▶',
}) {
  return (
    <ExpressivePressable onPress={onPress} disabled={disabled}>
      <LinearGradient
        colors={
          primary
            ? [theme.accent, '#7F121D']
            : [theme.bgElevated, theme.bgRecessed]
        }
        style={[
          styles.actionBtn,
          {
            borderColor: primary ? theme.accentGlow : theme.glassBorder,
            boxShadow: '0 8px 14px ' + (primary ? theme.accentSoft : '#0006'),
          },
        ]}
      >
        <Block style={{ flex: 1 }}>
          <Block style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={styles.actionTitle}>{title}</Text>
            {badge ? (
              <Block style={styles.actionBadge}>
                <Text style={styles.actionBadgeText}>{badge}</Text>
              </Block>
            ) : null}
          </Block>
          {subtitle ? (
            <Text style={styles.actionSubtitle}>{subtitle}</Text>
          ) : null}
        </Block>
        <Block
          style={[
            styles.actionCircle,
            {
              backgroundColor: primary
                ? 'rgba(255,255,255,0.18)'
                : 'rgba(255,255,255,0.07)',
            },
          ]}
        >
          <Text style={styles.actionIcon}>{rightIcon}</Text>
        </Block>
      </LinearGradient>
    </ExpressivePressable>
  );
}

export function PlayingCard({
  rank,
  suit,
  label,
  selected = false,
  playable = true,
  onPress,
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
            borderColor: selected
              ? '#F59E0B'
              : playable
              ? 'rgba(255,255,255,0.85)'
              : 'rgba(255,255,255,0.2)',
            transform: selected ? 'translateY(-14px)' : undefined,
            opacity: playable ? 1 : 0.48,
          },
        ]}
      >
        <Text style={[styles.cardRank, { color: suitColor }]}>{rank}</Text>
        <Text
          style={[styles.cardSuitCenter, { color: suitColor }]}
        >
          {suit}
        </Text>
        <Text
          style={[
            styles.cardRank,
            { color: suitColor, alignSelf: 'flex-end' },
          ]}
        >
          {rank}
        </Text>
      </Block>
    </ExpressivePressable>
  );
}

const styles = {
  credCard: {
    borderRadius: 26,
    padding: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  recessedWell: {
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
  },
  actionBtn: {
    borderRadius: 26,
    paddingBlock: 16,
    paddingInline: 18,
    borderWidth: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  actionBadge: {
    backgroundColor: 'rgba(0,0,0,0.34)',
    paddingInline: 8,
    paddingBlock: 3,
    borderRadius: 999,
  },
  actionBadgeText: {
    color: '#FFE4E6',
    fontSize: 10,
    fontWeight: '800',
  },
  actionSubtitle: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  actionCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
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
  cardRank: {
    fontSize: 13,
    fontWeight: '900',
    lineHeight: '15px',
  },
  cardSuitCenter: {
    fontSize: 24,
    textAlign: 'center',
  },
};
