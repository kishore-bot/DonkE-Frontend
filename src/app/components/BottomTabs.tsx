import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { Text } from '../../shared/ui/Text';
import { TABS, type Screen } from '../navigation';
import { styles } from '../styles/styles';

export function BottomTabs({ theme, screen, onSelect }: {
  theme: TableTheme; screen: Screen; onSelect: (screen: Screen) => void;
}) {
  return (
    <Block style={[styles.bottomTabBar, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
      {TABS.map((tab) => {
        const active = screen === tab.id;
        return (
          <ExpressivePressable key={tab.id} onPress={() => onSelect(tab.id)} pressed={active} containerStyle={styles.tabButton}>
            <Block style={[styles.tabItem, active && { backgroundColor: theme.accentSoft }]}>
              <Text style={{ color: active ? theme.accentGlow : theme.textMuted, fontWeight: active ? '900' : '700', fontSize: 12 }}>
                {tab.label}
              </Text>
            </Block>
          </ExpressivePressable>
        );
      })}
    </Block>
  );
}
