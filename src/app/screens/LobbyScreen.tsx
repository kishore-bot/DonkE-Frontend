import { lazy, Suspense } from 'react';
import type { Session } from '../../features/auth/types';
import type { ThemeId } from '../../shared/theme/sceneThemes';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';

const Online = lazy(() => import('../../features/online/components/Online').then(module => ({ default: module.Online })));

/** Stays mounted once opened, so a room or live match survives switching tabs. */
export function LobbyScreen({ theme, sceneTheme, active, session, setSession }: {
  theme: TableTheme; sceneTheme: ThemeId; active: boolean; session?: Session; setSession: (session?: Session) => void;
}) {
  return (
    <Block style={{ display: active ? 'flex' : 'none', flex: 1 }}>
      <ScrollRegion contentStyle={styles.scrollBody}>
        <Suspense fallback={<Text style={{ color: theme.textPrimary }}>Loading lobby…</Text>}>
          <Online key={session?.player.id ?? 'guest'} theme={sceneTheme} active={active}
            session={session} setSession={setSession} />
        </Suspense>
      </ScrollRegion>
    </Block>
  );
}
