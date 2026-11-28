import type { CSSProperties } from 'react';
import type { TableTheme } from '../theme/tableThemes';
import { Block } from './Block';
import { ExpressivePressable } from './ExpressivePressable';
import { LinearGradient } from './LinearGradient';
import { Text } from './Text';

export function CredActionButton({
  theme, title, subtitle, badge, onPress, primary = true, disabled = false, rightIcon = '▶',
}: {
  theme: TableTheme;
  title: string;
  subtitle?: string;
  badge?: string;
  onPress?: () => void;
  primary?: boolean;
  disabled?: boolean;
  rightIcon?: string;
}) {
  return (
    <ExpressivePressable onPress={onPress} disabled={disabled} feedback={primary ? 'confirm' : undefined}>
      <LinearGradient
        colors={primary ? [theme.accent, '#7F121D'] : [theme.bgElevated, theme.bgRecessed]}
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
          {subtitle ? <Text style={styles.actionSubtitle}>{subtitle}</Text> : null}
        </Block>
        <Block
          style={[
            styles.actionCircle,
            { backgroundColor: primary ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.07)' },
          ]}
        >
          <Text style={styles.actionIcon}>{rightIcon}</Text>
        </Block>
      </LinearGradient>
    </ExpressivePressable>
  );
}

const styles = {
  actionBtn: {
    borderRadius: 26,
    paddingBlock: 16,
    paddingInline: 18,
    borderWidth: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  actionBadge: { backgroundColor: 'rgba(0,0,0,0.34)', paddingInline: 8, paddingBlock: 3, borderRadius: 999 },
  actionBadgeText: { color: '#FFE4E6', fontSize: 10, fontWeight: '800' },
  actionSubtitle: { color: 'rgba(255,255,255,0.82)', fontSize: 12, fontWeight: '600', marginTop: 3 },
  actionCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  actionIcon: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
} satisfies Record<string, CSSProperties>;
