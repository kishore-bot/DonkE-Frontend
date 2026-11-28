import type { ReactNode } from 'react';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { NeoRecessedWell } from '../../shared/ui/NeoRecessedWell';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';

/** A row of equal-width choices with one selected. */
export function ChoiceChips<T extends string | number>({ theme, options, selected, onSelect, title, hint }: {
  theme: TableTheme; options: readonly T[]; selected: T; onSelect: (value: T) => void;
  title: (value: T) => ReactNode; hint?: (value: T) => ReactNode;
}) {
  return (
    <Block style={styles.chipRow}>
      {options.map((option) => {
        const active = selected === option;
        return (
          <ExpressivePressable key={option} onPress={() => onSelect(option)} containerStyle={{ flex: 1 }}>
            <NeoRecessedWell
              theme={theme}
              style={[styles.selectChip, active && { borderColor: theme.accent, backgroundColor: theme.accentSoft }]}
            >
              <Text style={{ color: theme.textPrimary, fontWeight: '900' }}>{title(option)}</Text>
              {hint && <Text style={{ color: theme.textMuted, fontSize: 11 }}>{hint(option)}</Text>}
            </NeoRecessedWell>
          </ExpressivePressable>
        );
      })}
    </Block>
  );
}
