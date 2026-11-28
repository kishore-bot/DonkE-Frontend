// Style sheets load in this order: base, then each feature's own, then the shell overrides.
import './styles/base.css';
import { useEffect, useState, type CSSProperties } from 'react';
import { browserInvite } from '../features/online/helpers/invite';
import { shouldResumeMatch } from '../features/online/helpers/matchPreferences';
import { usePractice } from '../features/practice/hooks/usePractice';
import type { Difficulty } from '../features/practice/types';
import { Replay } from '../features/replay/components/Replay';
import { StoryChallenge } from '../features/story/components/StoryChallenge';
import type { StoryEntry } from '../features/story/types';
import { Block } from '../shared/ui/Block';
import { ScrollRegion } from '../shared/ui/ScrollRegion';
import { AppHeader } from './components/AppHeader';
import { BottomTabs } from './components/BottomTabs';
import { RulesModal } from './components/RulesModal';
import { asStoryAttempt } from './helpers/storyAttempt';
import { useNotice } from './hooks/useNotice';
import { usePlayerSession } from './hooks/usePlayerSession';
import { useTableTheme } from './hooks/useTableTheme';
import { isTab, type Screen } from './navigation';
import { HomeScreen } from './screens/HomeScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { isPlayerTab, PlayerTabScreen } from './screens/PlayerTabScreen';
import { PracticeSetupScreen, type BotLevel } from './screens/PracticeSetupScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ResultScreen } from './screens/ResultScreen';
import { TableScreen } from './screens/TableScreen';
import './styles/shell.css';
import './styles/player-features.css';
import { styles } from './styles/styles';

/** Owns navigation and the state that must survive moving between screens. */
export default function App() {
  const [session, setSession] = usePlayerSession();
  const [challengeCode] = useState(() => new URLSearchParams(location.search).get('challenge'));
  const [screen, setScreen] = useState<Screen>(() => {
    if (challengeCode) return 'challenge';
    return browserInvite(location) || shouldResumeMatch(session?.player.id) ? 'live_online' : 'home';
  });
  const { themeKey, setThemeKey, theme, sceneTheme } = useTableTheme();
  const [onlineOpened, setOnlineOpened] = useState(screen === 'live_online');
  const [matchActive, setMatchActive] = useState(false);
  const notice = useNotice();
  const [showRules, setShowRules] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [action, setAction] = useState(0);
  const [seats, setSeats] = useState(4);
  const [botLevel, setBotLevel] = useState<BotLevel>('Medium');
  const [showEvents, setShowEvents] = useState(false);
  const [storyTable, setStoryTable] = useState(false);
  const game = usePractice();
  const storyAttempt = asStoryAttempt(game.session);
  useEffect(() => {
    if (screen === 'table' && storyAttempt?.view.outcome) setScreen('result');
  }, [screen, storyAttempt]);

  const goHome = () => setScreen('home');
  function openLobby() { setOnlineOpened(true); setScreen('live_online'); }
  function startPracticeGame() {
    setStoryTable(false);
    setShowEvents(false);
    setScreen('table');
    void game.start(seats, botLevel.toLowerCase() as Difficulty);
  }
  function startStory(entry: StoryEntry) {
    setStoryTable(true);
    setShowEvents(false);
    setScreen('table');
    void game.startStory(entry);
  }

  return (
    <div className="app-shell" style={{ '--accent': theme.accent, '--glow': theme.accentSoft } as CSSProperties}>
      <Block style={[styles.safeRoot, { backgroundColor: theme.bgPrimary }]}>
        {screen !== 'table' && !(screen === 'live_online' && matchActive) && <AppHeader theme={theme} showBack={!isTab(screen)} onHome={goHome} onProfile={() => setScreen('profile')} />}

        {screen === 'home' && <HomeScreen theme={theme} notice={notice} seats={seats} session={session}
          hero={{ sceneTheme, showModel, onToggleModel: () => setShowModel(!showModel), action, onAnimate: () => setAction(value => value + 1) }}
          onSetup={() => setScreen('practice_setup')} onReplay={() => setScreen('replay')} onStory={startStory}
          onShowRules={() => setShowRules(true)} onOpenLobby={openLobby} />}

        {screen === 'challenge' && challengeCode && <ScrollRegion contentStyle={styles.scrollBody}>
          <StoryChallenge code={challengeCode} onPlay={startStory} />
        </ScrollRegion>}

        {screen === 'practice_setup' && <PracticeSetupScreen theme={theme} seats={seats} onSeats={setSeats}
          botLevel={botLevel} onBotLevel={setBotLevel} onStart={startPracticeGame} />}

        {screen === 'table' && <TableScreen theme={theme} sceneTheme={sceneTheme} game={game} storyTable={storyTable} showEvents={showEvents}
          onToggleEvents={() => setShowEvents(value => !value)} onLeave={goHome} onViewResult={() => setScreen('result')} />}

        {screen === 'result' && <ResultScreen theme={theme} game={game} session={session}
          onStory={startStory} onPlayAgain={startPracticeGame} onHome={goHome} />}

        {screen === 'replay' && <ScrollRegion contentStyle={styles.scrollBody}><Replay theme={sceneTheme} /></ScrollRegion>}
        {onlineOpened && <LobbyScreen theme={theme} sceneTheme={sceneTheme} active={screen === 'live_online'}
          session={session} setSession={setSession} matchActive={matchActive} onMatchActive={setMatchActive} />}

        {isPlayerTab(screen) && <PlayerTabScreen tab={screen} session={session} sceneTheme={sceneTheme}
          onOpenLobby={openLobby} onHome={goHome} />}

        {screen === 'profile' && <ProfileScreen theme={theme} themeKey={themeKey} onTheme={setThemeKey}
          session={session} setSession={setSession} onOpenLobby={openLobby} onStory={startStory} />}

        <RulesModal theme={theme} visible={showRules} onDismiss={() => setShowRules(false)} />

        {isTab(screen) && <BottomTabs theme={theme} screen={screen} onSelect={setScreen} />}
      </Block>
    </div>
  );
}
