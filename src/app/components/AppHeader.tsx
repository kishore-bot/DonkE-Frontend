import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';

export function AppHeader({ theme, showBack, onHome, onProfile }: {
  theme: TableTheme; showBack: boolean; onHome: () => void; onProfile: () => void;
}) {
  return (
    <Block style={styles.topHeader}>
      <Block style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {showBack && (
          <ExpressivePressable onPress={onHome}>
            <Block style={[styles.backChip, { backgroundColor: theme.bgElevated, borderColor: theme.glassBorder }]}>
              <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>← Home</Text>
            </Block>
          </ExpressivePressable>
        )}
        <Text style={[styles.brandTitle, { color: theme.textPrimary }]}>
          Donk<Text style={{ color: theme.accent }}>E</Text>
        </Text>
      </Block>

      <ExpressivePressable onPress={onProfile}>
        <Block style={[styles.mmrPill, { backgroundColor: theme.bgElevated, borderColor: theme.glassBorder }]}>
          <Text style={[styles.mmrText, { color: theme.secondary }]}>Profile</Text>
        </Block>
      </ExpressivePressable>
    </Block>
  );
}
