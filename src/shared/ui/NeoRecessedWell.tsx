import type { CSSProperties, ReactNode } from 'react';
import type { TableTheme } from '../theme/tableThemes';
import { Block } from './Block';
import type { Style } from './styles';

export function NeoRecessedWell({ theme, children, style }: {
  theme: TableTheme; children?: ReactNode; style?: Style;
}) {
  return (
    <Block
      style={[
        recessedWell,
        { backgroundColor: theme.bgRecessed, borderColor: 'rgba(255,255,255,0.06)' },
        style,
      ]}
    >
      {children}
    </Block>
  );
}

const recessedWell: CSSProperties = {
  borderRadius: 18,
  padding: 12,
  borderWidth: 1,
};
