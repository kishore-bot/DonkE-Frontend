import { TABLE_THEMES, type TableTheme, type TableThemeId } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { NeoRecessedWell } from '../../shared/ui/NeoRecessedWell';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';

export function ThemePicker({ theme, selected, onSelect }: {
  theme: TableTheme; selected: TableThemeId; onSelect: (id: TableThemeId) => void;
}) {
  return (
    <CredGlassCard theme={theme} highlighted style={{ marginTop: 14 }}>
      <Text style={[styles.cardHeading, { color: theme.textPrimary }]}>
        Table Theme
      </Text>
      <Text style={[styles.cardSub, { color: theme.textMuted }]}>
        Switch the entire app palette, aura & power system theme
      </Text>

      <Block style={{ marginTop: 12, gap: 10 }}>
        {(Object.keys(TABLE_THEMES) as TableThemeId[]).map((id) => {
          const item = TABLE_THEMES[id];
          const active = selected === id;
          return (
            <ExpressivePressable key={id} onPress={() => onSelect(id)}>
              <NeoRecessedWell
                theme={theme}
                style={[styles.rowBetween, active && { borderColor: item.accent, backgroundColor: item.accentSoft }]}
              >
                <Block>
                  <Text style={{ color: theme.textPrimary, fontWeight: '900' }}>
                    {item.name}
                  </Text>
                  <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                    {item.subtitle}
                  </Text>
                </Block>
                <Text style={{ color: active ? item.accentGlow : theme.textMuted, fontWeight: '900' }}>
                  {active ? 'ACTIVE' : 'SELECT'}
                </Text>
              </NeoRecessedWell>
            </ExpressivePressable>
          );
        })}
      </Block>
    </CredGlassCard>
  );
}
