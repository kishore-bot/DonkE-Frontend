// Style sheets load in this order: base, then each feature's own, then the shell overrides.
import { DailyLoginProvider, DailyRewardPopup } from '../features/progress/components/DailyLogin';
import { PlayerEquipment } from '../features/progress/components/PlayerEquipment';
import './styles/tokens.css';
import './styles/base.css';
import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react';
import { browserInvite } from '../features/online/helpers/invite';
import { shouldResumeMatch } from '../features/online/helpers/matchPreferences';
import { forgetTable, savedTable, saveTable } from '../features/practice/helpers/resume';
import { usePractice } from '../features/practice/hooks/usePractice';
import type { Difficulty } from '../features/practice/types';
import { GuideTour } from '../features/guide/components/GuideTour';
import { guideSeen, markGuideSeen } from '../features/guide/helpers/guideSeen';
import { HOME_GUIDE } from '../features/guide/steps';
import { PlayerTitles } from '../features/finals/components/PlayerTitles';
import { StoryChallenge } from '../features/story/components/StoryChallenge';
import { isRoyalTrialsPreview } from '../features/story/content/royalTrials';
import { beginDuel, findDuel } from '../features/story/helpers/campaignProgress';
import type { CampaignDuel, StoryEntry } from '../features/story/types';
import { preloadAnnouncer } from '../shared/audio/announcer';
import { installAudio } from '../shared/audio/engine';
import { hideSplash } from '../shared/pwa/app';
import { setMusicScene } from '../shared/audio/music';
import { playControlSound } from '../shared/audio/touchSound';
import { asset } from '../shared/helpers/asset';
import { Block } from '../shared/ui/Block';
import { ScreenSkeleton } from '../shared/ui/ScreenSkeleton';
import { ScrollRegion } from '../shared/ui/ScrollRegion';
import { AppHeader } from './components/AppHeader';
import { BottomTabs } from './components/BottomTabs';
import { RulesModal } from './components/RulesModal';
import { useNotice } from './hooks/useNotice';
import { useScreen } from './hooks/useScreen';
import { usePlayerSession } from './hooks/usePlayerSession';
import { useTableTheme } from './hooks/useTableTheme';
import { isTab, type Screen } from './navigation';
import { HomeScreen } from './screens/HomeScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { isPlayerTab, PlayerTabScreen } from './screens/PlayerTabScreen';
import { PracticeSetupScreen, type BotLevel } from './screens/PracticeSetupScreen';
import { ResultScreen } from './screens/ResultScreen';
import { TableScreen, type TableKind } from './screens/TableScreen';
import './styles/shell.css';
import './styles/player-features.css';
import './styles/realm.css';
import '../features/table/styles/arena.css';
import '../features/table/styles/hand.css';
import './styles/portrait.css';
import './styles/clover.css';
import './styles/navigation.css';
import './styles/materials.css';
import './styles/buttons.css';
import './styles/motion.css';
import './styles/polish.css';
import { styles } from './styles/styles';
import { loadCampaign, loadProfile, prefetchLikelyScreens } from './prefetch';

const CampaignScreen = lazy(() => loadCampaign().then(module => ({ default: module.CampaignScreen })));
const ProfileScreen = lazy(() => loadProfile().then(module => ({ default: module.ProfileScreen })));
const Replay = lazy(() => import('../features/replay/components/Replay').then(module => ({ default: module.Replay })));

/** Owns navigation and the state that must survive moving between screens. */
export default function App() {
  const [session, setSession] = usePlayerSession();
  const [challengeCode] = useState(() => new URLSearchParams(location.search).get('challenge'));
  const [seasonPreview] = useState(isRoyalTrialsPreview);
  // A table saved before the tab was discarded (a locked phone) reopens first.
  const [resuming] = useState(() => challengeCode || seasonPreview || browserInvite(location) ? undefined : savedTable());
  const [screen, setScreen] = useScreen((): Screen => {
    if (challengeCode) return 'challenge';
    if (seasonPreview) return 'campaign';
    if (resuming) return 'table';
    return browserInvite(location) || shouldResumeMatch(session?.player.id) ? 'live_online' : 'home';
  });
  const { themeKey, setThemeKey, theme, sceneTheme } = useTableTheme();
  const realm = screen === 'home' || screen === 'campaign';
  const primaryNav = isTab(screen) || screen === 'campaign';
  const [onlineOpened, setOnlineOpened] = useState(screen === 'live_online');
  const [matchActive, setMatchActive] = useState(false);
  const notice = useNotice(!seasonPreview);
  const [showRules, setShowRules] = useState(false);
  // First visit: tour the home screen once; How to Play can start it again.
  const [guideOpen, setGuideOpen] = useState(() => screen === 'home' && !guideSeen());
  const closeGuide = () => { markGuideSeen(); setGuideOpen(false); };
  const [seats, setSeats] = useState(4);
  const [botLevel, setBotLevel] = useState<BotLevel>('Medium');
  const [showEvents, setShowEvents] = useState(false);
  const [tableKind, setTableKind] = useState<TableKind>(resuming?.kind ?? 'practice');
  const [duel, setDuel] = useState<CampaignDuel | undefined>(resuming?.duel);
  const [campaignEntry, setCampaignEntry] = useState<{ opening?: CampaignDuel; chapter?: string; season: boolean }>({ season: false });
  const game = usePractice(session?.access_token);

  useEffect(() => {
    hideSplash();
    const remove = installAudio();
    preloadAnnouncer();
    prefetchLikelyScreens();
    if (resuming) void game.resume(resuming.session, resuming.story);
    return remove;
    // Once per page load.
  }, []);
  // Keep the table in this tab's storage while it is open; forget it once left.
  useEffect(() => {
    if ((screen === 'table' || screen === 'result') && game.session) {
      saveTable({ kind: tableKind, session: game.session, duel, story: game.story });
    } else if (screen !== 'table' && screen !== 'result') forgetTable();
  }, [screen, game.session, tableKind, duel, game.story]);
  const atTable = screen === 'table' || (screen === 'live_online' && matchActive);
  useEffect(() => { setMusicScene(atTable ? 'table' : 'home'); }, [atTable]);
  function leaveTable(next: () => void) {
    game.leave();
    next();
  }

  const goHome = () => setScreen('home');
  function showCampaign(entry: { opening?: CampaignDuel; chapter?: string; season: boolean }) {
    setCampaignEntry(entry);
    setScreen('campaign');
  }
  const openCampaign = () => showCampaign({ season: false });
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
  function startDuel(next: CampaignDuel) {
    const chapter = findDuel(next);
    const found = session && !chapter?.chronicle ? chapter : beginDuel(next);
    if (!found) return;
    setDuel(next);
    setTableKind('campaign');
    setShowEvents(false);
    setScreen('table');
    void game.start(found.chapter.rivals.length + 1, found.chapter.level, next, found.chronicle);
  }

  return (
    <DailyLoginProvider token={session?.access_token}>
    <PlayerEquipment token={session?.access_token}>
    <PlayerTitles token={session?.access_token}>
    <div onClick={event => playControlSound(event.nativeEvent, 'click')}
      onChange={event => playControlSound(event.nativeEvent, 'change')} data-screen={screen} data-primary-nav={primaryNav || undefined} data-table-kind={screen === 'table' || screen === 'result' ? tableKind : undefined}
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
          glassActions={screen === 'home'} playerName={session?.player.display_name} onHome={goHome} onProfile={() => setScreen('profile')} />}

        {atTable && <div className="rotate-hint" role="status"><span aria-hidden="true">⟳</span><strong>Turn your phone upright</strong><small>The table is laid out for portrait play.</small></div>}
        {primaryNav && <BottomTabs screen={screen === 'campaign' ? 'home' : screen} onSelect={setScreen} />}

        {screen === 'home' && <HomeScreen notice={notice} seats={seats} session={session}
          onSetup={() => setScreen('practice_setup')} onReplay={() => setScreen('replay')} onCampaign={openCampaign}
          onShowRules={() => setShowRules(true)} onOpenLobby={openLobby} />}
        {screen === 'campaign' && <Suspense fallback={<ScreenSkeleton label="Loading campaign" />}><CampaignScreen session={session} opening={campaignEntry.opening}
          chapter={campaignEntry.chapter} showSeason={campaignEntry.season} onDuel={startDuel} onStory={startStory} onOpenLobby={openLobby} /></Suspense>}

        {screen === 'challenge' && challengeCode && <ScrollRegion>
          <StoryChallenge code={challengeCode} onPlay={startStory} />
        </ScrollRegion>}

        {screen === 'practice_setup' && <PracticeSetupScreen seats={seats} onSeats={setSeats}
          botLevel={botLevel} onBotLevel={setBotLevel} onStart={startPracticeGame} />}

        {screen === 'table' && <TableScreen theme={theme} game={game} tableKind={tableKind} duel={duel} showEvents={showEvents}
          onToggleEvents={() => setShowEvents(value => !value)} onLeave={() => leaveTable(tableKind === 'campaign' ? openCampaign : goHome)} onViewResult={() => setScreen('result')}
          onShowRules={() => setShowRules(true)} />}

        {screen === 'result' && <ResultScreen game={game} session={session}
          duel={tableKind === 'campaign' ? duel : undefined} practice={tableKind === 'practice'}
          onDuel={startDuel} onNextChapter={next => showCampaign({ opening: next, season: false })}
          onStoryChapter={chapter => showCampaign({ chapter, season: false })}
          onStory={startStory} onPlayAgain={startPracticeGame} onCampaign={openCampaign} onHome={goHome} />}

        {screen === 'replay' && <ScrollRegion><main className="clover-page">
          <Suspense fallback={<ScreenSkeleton label="Loading replay" />}><Replay theme={sceneTheme} /></Suspense>
        </main></ScrollRegion>}
        {onlineOpened && <LobbyScreen theme={theme} sceneTheme={sceneTheme} active={screen === 'live_online'}
          session={session} setSession={setSession} matchActive={matchActive} onMatchActive={setMatchActive} onShowRules={() => setShowRules(true)}
          onPractice={() => setScreen('practice_setup')} />}

        {isPlayerTab(screen) && <PlayerTabScreen tab={screen} session={session} sceneTheme={sceneTheme}
          onOpenLobby={openLobby} onCampaign={() => showCampaign({ season: true })} />}

        {screen === 'profile' && <Suspense fallback={<ScreenSkeleton label="Loading profile" />}><ProfileScreen themeKey={themeKey} onTheme={setThemeKey}
          session={session} setSession={setSession} onOpenLobby={openLobby} onStory={startStory} /></Suspense>}

        <RulesModal visible={showRules} onDismiss={() => setShowRules(false)}
          onTour={screen === 'home' ? () => { setShowRules(false); setGuideOpen(true); } : undefined} />

      </Block>
      {guideOpen && screen === 'home' && <GuideTour steps={HOME_GUIDE} onClose={closeGuide}
        onPlay={() => setScreen('practice_setup')} />}
      <DailyRewardPopup paused={atTable || screen === 'result' || (guideOpen && screen === 'home')} />
    </div>
    </PlayerTitles>
    </PlayerEquipment>
    </DailyLoginProvider>
  );
}
