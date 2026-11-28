import { TABLE_THEMES, type TableThemeId } from '../../shared/theme/tableThemes';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';

export function ThemePicker({ selected, onSelect }: {
  selected: TableThemeId; onSelect: (id: TableThemeId) => void;
}) {
  return (
    <section className="panel">
      <h2><CloverIcon name="cards" />Table theme</h2>
      <div className="theme-choices">
        {(Object.keys(TABLE_THEMES) as TableThemeId[]).map((id) => {
          const item = TABLE_THEMES[id];
          const active = selected === id;
          return (
            <ExpressivePressable key={id} className="clover-button clover-choice" label={item.name}
              pressed={active} feedback="tap" onPress={() => onSelect(id)}>
              <span className="theme-swatch" style={{ background: item.accent, color: item.accentSoft }} aria-hidden="true">✦</span>
              <span><strong>{item.name}</strong><small>{item.subtitle}</small></span>
              {active && <span className="choice-mark" aria-hidden="true">✓</span>}
            </ExpressivePressable>
          );
        })}
      </div>
    </section>
  );
}
