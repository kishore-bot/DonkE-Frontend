import { useEffect, useState } from 'react';
import { isTableThemeId, TABLE_THEMES, type TableThemeId } from '../../shared/theme/tableThemes';
import type { ThemeId } from '../../shared/theme/sceneThemes';

// The stored key predates the current layout; changing it would reset saved choices.
const KEY = 'donke-approved-theme';

/** The saved table palette, and the 3D scene theme that goes with it. */
export function useTableTheme() {
  const [themeKey, setThemeKey] = useState<TableThemeId>(() => {
    const saved = localStorage.getItem(KEY);
    return isTableThemeId(saved) ? saved : 'kalari_crimson';
  });
  useEffect(() => { localStorage.setItem(KEY, themeKey); }, [themeKey]);
  const sceneTheme: ThemeId = themeKey === 'kalari_crimson' ? 'crimson' : 'tempest';
  return { themeKey, setThemeKey, theme: TABLE_THEMES[themeKey], sceneTheme };
}
