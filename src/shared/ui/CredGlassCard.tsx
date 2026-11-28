import type { CSSProperties, ReactNode } from 'react';
import type { TableTheme } from '../theme/tableThemes';
import { Block } from './Block';
import { LinearGradient } from './LinearGradient';
import type { Style } from './styles';

export function CredGlassCard({ theme, children, style, highlighted = false }: {
  theme: TableTheme; children?: ReactNode; style?: Style; highlighted?: boolean;
}) {
  return (
    <Block
      style={[
        credCard,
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

const credCard: CSSProperties = {
  borderRadius: 26,
  padding: 16,
  borderWidth: 1,
  overflow: 'hidden',
};
