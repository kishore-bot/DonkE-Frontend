import { lazy, Suspense } from 'react';
import { asset } from '../../shared/helpers/asset';
import type { ThemeId } from '../../shared/theme/sceneThemes';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';

const Stage = lazy(() => import('../../features/home/components/Stage'));

export function HeroCard({ theme, sceneTheme, showModel, onToggleModel, action, onAnimate }: {
  theme: TableTheme; sceneTheme: ThemeId; showModel: boolean; onToggleModel: () => void; action: number; onAnimate: () => void;
}) {
  return (
    <CredGlassCard theme={theme} highlighted style={styles.heroFrame}>
      <img className="hero-art" src={asset('/art/' + sceneTheme + '.webp')} alt="" />
      {showModel && <div className="hero-arena">
        <Suspense fallback={null}><Stage key={sceneTheme} theme={sceneTheme} hero
          action={action > 0} signature={action} /></Suspense>
      </div>}
      <div className="hero-actions">
        <button onClick={onToggleModel}>{showModel ? 'Artwork' : '3D preview'}</button>
        {showModel && <button onClick={onAnimate}>Play animation</button>}
      </div>
      <Block style={[styles.floatingAce, { borderColor: theme.accent }]}>
        <Text style={styles.floatingAceRank}>A</Text>
        <Text style={styles.floatingAceSuit}>♠</Text>
      </Block>

      <Block style={[styles.heroGlassOverlay, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
        <Text style={[styles.heroSub, { color: theme.accentGlow }]}>
          {theme.heroBadge}
        </Text>
        <Text style={styles.heroMain}>{theme.heroTitle}</Text>
        <Block style={styles.manaTrack}>
          <Block style={[styles.manaFill, { backgroundColor: theme.accent, width: '92%' }]} />
        </Block>
        <Text style={styles.manaCaption}>
          POWER OUTPUT: {theme.manaLabel}
        </Text>
      </Block>
    </CredGlassCard>
  );
}
