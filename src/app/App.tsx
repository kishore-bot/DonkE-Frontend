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
import { asset } from '../shared/helpers/asset';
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
import { CampaignScreen } from './screens/CampaignScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { isPlayerTab, PlayerTabScreen } from './screens/PlayerTabScreen';
import { PracticeSetupScreen, type BotLevel } from './screens/PracticeSetupScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ResultScreen } from './screens/ResultScreen';
import { TableScreen } from './screens/TableScreen';
import './styles/shell.css';
import './styles/player-features.css';
import './styles/realm.css';
import '../features/table/styles/arena.css';
import './styles/portrait.css';
import './styles/clover.css';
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
  const realm = screen === 'home' || screen === 'campaign';
  const [onlineOpened, setOnlineOpened] = useState(screen === 'live_online');
  const [matchActive, setMatchActive] = useState(false);
  const notice = useNotice();
  const [showRules, setShowRules] = useState(false);
  const [seats, setSeats] = useState(4);
  const [botLevel, setBotLevel] = useState<BotLevel>('Medium');
  const [showEvents, setShowEvents] = useState(false);
  const [tableKind, setTableKind] = useState<'practice' | 'story' | 'prologue'>('practice');
  const game = usePractice();
  const storyAttempt = asStoryAttempt(game.session);
  useEffect(() => {
    if (screen === 'table' && storyAttempt?.view.outcome) setScreen('result');
  }, [screen, storyAttempt]);

  const goHome = () => setScreen('home');
  const openCampaign = () => setScreen('campaign');
  function openLobby() { setOnlineOpened(true); setScreen('live_online'); }
  function startPracticeGame() {
    setTableKind('practice');
    setShowEvents(false);
    setScreen('table');
    void game.start(seats, botLevel.toLowerCase() as Difficulty);
  }
  function startStory(entry: StoryEntry) {
    setTableKind('story');
    setShowEvents(false);
    setScreen('table');
    void game.startStory(entry);
  }
  function startPrologue() {
    setTableKind('prologue');
    setShowEvents(false);
    setScreen('table');
    void game.start(2, 'easy');
  }

  return (
    <div data-screen={screen} data-table-kind={screen === 'table' || screen === 'result' ? tableKind : undefined}
      className={'app-shell' + (realm ? ' realm-shell' : '') + (screen === 'table' || (screen === 'live_online' && matchActive) ? ' arena-shell' : '')}
      style={{
        '--accent': theme.accent, '--glow': theme.accentSoft,
        '--arena-art': 'url(' + asset('/art/clover-arena.webp') + ')',
        '--clover-cover': 'url(' + asset('/art/clover-home.webp') + ')',
        '--clover-archive': 'url(' + asset('/art/clover-challenge.webp') + ')',
        '--clover-icons': 'url(' + asset('/art/clover-icons.png') + ')',
      } as CSSProperties}>
      <Block style={[styles.safeRoot, !realm && { backgroundColor: theme.bgPrimary }]}>
        {screen !== 'table' && !(screen === 'live_online' && matchActive) && <AppHeader showBack={!isTab(screen)}
          playerName={session?.player.display_name} onHome={goHome} onProfile={() => setScreen('profile')} />}

        {screen === 'home' && <HomeScreen notice={notice} seats={seats} session={session}
          onSetup={() => setScreen('practice_setup')} onReplay={() => setScreen('replay')} onCampaign={openCampaign}
          onShowRules={() => setShowRules(true)} onOpenLobby={openLobby} />}
        {screen === 'campaign' && <CampaignScreen session={session} onStory={startStory} onPrologue={startPrologue} />}

        {screen === 'challenge' && challengeCode && <ScrollRegion contentStyle={styles.scrollBody}>
          <StoryChallenge code={challengeCode} onPlay={startStory} />
        </ScrollRegion>}

        {screen === 'practice_setup' && <PracticeSetupScreen seats={seats} onSeats={setSeats}
          botLevel={botLevel} onBotLevel={setBotLevel} onStart={startPracticeGame} />}

        {screen === 'table' && <TableScreen theme={theme} sceneTheme={sceneTheme} game={game} tableKind={tableKind} showEvents={showEvents}
          onToggleEvents={() => setShowEvents(value => !value)} onLeave={tableKind === 'prologue' ? openCampaign : goHome} onViewResult={() => setScreen('result')}
          onShowRules={() => setShowRules(true)} />}

        {screen === 'result' && <ResultScreen theme={theme} game={game} session={session}
          prologue={tableKind === 'prologue'} practice={tableKind === 'practice'}
          onStory={startStory} onPlayAgain={tableKind === 'prologue' ? startPrologue : startPracticeGame}
          onCampaign={openCampaign} onHome={goHome} />}

        {screen === 'replay' && <ScrollRegion><main className="clover-page"><Replay theme={sceneTheme} /></main></ScrollRegion>}
        {onlineOpened && <LobbyScreen theme={theme} sceneTheme={sceneTheme} active={screen === 'live_online'}
          session={session} setSession={setSession} matchActive={matchActive} onMatchActive={setMatchActive} onShowRules={() => setShowRules(true)}
          onPractice={() => setScreen('practice_setup')} />}

        {isPlayerTab(screen) && <PlayerTabScreen tab={screen} session={session} sceneTheme={sceneTheme}
          onOpenLobby={openLobby} onCampaign={openCampaign} />}

        {screen === 'profile' && <ProfileScreen themeKey={themeKey} onTheme={setThemeKey}
          session={session} setSession={setSession} onOpenLobby={openLobby} onStory={startStory} />}

        <RulesModal visible={showRules} onDismiss={() => setShowRules(false)} />

        {(isTab(screen) || screen === 'campaign') && <BottomTabs screen={screen === 'campaign' ? 'home' : screen} onSelect={setScreen} />}
      </Block>
    </div>
  );
}
