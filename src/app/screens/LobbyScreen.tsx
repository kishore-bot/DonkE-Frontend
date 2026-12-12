import { lazy, Suspense, type Dispatch, type SetStateAction } from 'react';
import type { Session } from '../../features/auth/types';
import type { ThemeId } from '../../shared/theme/sceneThemes';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { ScreenSkeleton } from '../../shared/ui/ScreenSkeleton';
import { loaders } from '../prefetch';

const Online = lazy(() => loaders.online().then(module => ({ default: module.Online })));

/** Stays mounted once opened, so a room or live match survives switching tabs. */
export function LobbyScreen({ theme, sceneTheme, active, session, setSession, matchActive, onMatchActive, onShowRules, onPractice }: {
  theme: TableTheme; sceneTheme: ThemeId; active: boolean; session?: Session; setSession: Dispatch<SetStateAction<Session | undefined>>;
  matchActive: boolean; onMatchActive: (active: boolean) => void; onShowRules: () => void; onPractice: () => void;
}) {
  return (
    <Block style={{ display: active ? 'flex' : 'none', flex: 1 }}>
      <ScrollRegion contentStyle={matchActive ? { height: '100%', overflow: 'hidden' } : undefined}>
        <Suspense fallback={<ScreenSkeleton label="Loading lobby" />}>
          <Online key={session?.player.id ?? 'guest'} theme={sceneTheme} active={active}
            session={session} setSession={setSession} onMatchActive={onMatchActive} onShowRules={onShowRules} onPractice={onPractice} />
        </Suspense>
      </ScrollRegion>
    </Block>
  );
}
