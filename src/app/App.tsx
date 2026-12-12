// Style sheets load in this order: art and base, then the shell, then the shared screen styles. Each screen's own sheet comes with its code.
import { DailyLoginProvider, DailyRewardPopup } from '../features/progress/components/DailyLogin';
import { PlayerEquipment } from '../features/progress/components/PlayerEquipment';
import './styles/tokens.css';
import './styles/delivery.css';
import './styles/base.css';
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { browserInvite } from '../features/online/helpers/invite';
import { shouldResumeMatch } from '../features/online/helpers/matchPreferences';
import { forgetTable, savedTable, saveTable } from '../features/practice/helpers/resume';
import { usePractice } from '../features/practice/hooks/usePractice';
import type { Difficulty } from '../features/practice/types';
import { guideSeen, markGuideSeen } from '../features/guide/helpers/guideSeen';
import { HOME_GUIDE } from '../features/guide/steps';
import { PlayerTitles } from '../features/finals/components/PlayerTitles';
import { isRoyalTrialsPreview } from '../features/story/helpers/preview';
import type { CampaignDuel, StoryEntry } from '../features/story/types';
import { controlSound, setScene, startAudio } from '../shared/audio/startup';
import { hideSplash } from '../shared/pwa/app';
import { Block } from '../shared/ui/Block';
import { OfflineBanner } from '../shared/ui/OfflineBanner';
import { ScreenSkeleton } from '../shared/ui/ScreenSkeleton';
import { ScrollRegion } from '../shared/ui/ScrollRegion';
import { AppHeader } from './components/AppHeader';
import { BottomTabs } from './components/BottomTabs';
import { useNotice } from './hooks/useNotice';
import { useScreen } from './hooks/useScreen';
import { usePlayerSession } from './hooks/usePlayerSession';
import { useTableTheme } from './hooks/useTableTheme';
import { isPlayerTab, isTab, type Screen } from './navigation';
import { HomeScreen } from './screens/HomeScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import type { BotLevel } from './screens/PracticeSetupScreen';
import type { TableKind } from './screens/TableScreen';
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
import './styles/adaptive.css';
import './styles/liquid.css';
import { styles } from './styles/styles';
import { loaders, prefetchLikelyScreens } from './prefetch';

// Everything but the home screen loads on demand. Taps stay instant because the
// likely next screens are fetched when the browser is idle and when a finger
// or pointer reaches their entry points (see prefetch.ts).
const CampaignScreen = lazy(() => loaders.campaign().then(module => ({ default: module.CampaignScreen })));
const ProfileScreen = lazy(() => loaders.profile().then(module => ({ default: module.ProfileScreen })));
const PracticeSetupScreen = lazy(() => loaders.setup().then(module => ({ default: module.PracticeSetupScreen })));
const TableScreen = lazy(() => loaders.table().then(module => ({ default: module.TableScreen })));
const ResultScreen = lazy(() => loaders.result().then(module => ({ default: module.ResultScreen })));
const PlayerTabScreen = lazy(() => loaders.tabs().then(module => ({ default: module.PlayerTabScreen })));
const Replay = lazy(() => loaders.replay().then(module => ({ default: module.Replay })));
const RulesModal = lazy(() => loaders.rules().then(module => ({ default: module.RulesModal })));
const GuideTour = lazy(() => loaders.guide().then(module => ({ default: module.GuideTour })));
const StoryChallenge = lazy(() => loaders.challenge().then(module => ({ default: module.StoryChallenge })));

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
  // The rules dialog's code loads on first use, then stays mounted so closing it can animate.
  const [showRules, setShowRules] = useState(false);
  const [rulesOpened, setRulesOpened] = useState(false);
  const openRules = () => { setRulesOpened(true); setShowRules(true); };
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
    const stopAudio = startAudio();
    prefetchLikelyScreens();
    if (resuming) void game.resume(resuming.session, resuming.story);
    return stopAudio;
    // Once per page load.
  }, []);
  // Keep the table in this tab's storage while it is open; forget it once left.
  useEffect(() => {
    if ((screen === 'table' || screen === 'result') && game.session) {
      saveTable({ kind: tableKind, session: game.session, duel, story: game.story });
    } else if (screen !== 'table' && screen !== 'result') forgetTable();
  }, [screen, game.session, tableKind, duel, game.story]);
  const atTable = screen === 'table' || (screen === 'live_online' && matchActive);
  useEffect(() => { setScene(atTable ? 'table' : 'home'); }, [atTable]);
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
  // The duel lookup lives with the campaign code, which the home screen does not need. It is
  // fetched when a screen that starts duels opens, so a duel starts in the same tap.
  const duels = useRef<typeof import('../features/story/helpers/campaignProgress')>(undefined);
  useEffect(() => {
    if ((screen === 'campaign' || screen === 'result') && !duels.current) {
      void import('../features/story/helpers/campaignProgress').then(module => { duels.current = module; });
    }
  }, [screen]);
  function startDuel(next: CampaignDuel) {
    if (duels.current) openDuel(duels.current, next);
    else void import('../features/story/helpers/campaignProgress').then(module => { duels.current = module; openDuel(module, next); });
  }
  function openDuel({ beginDuel, findDuel }: NonNullable<typeof duels.current>, next: CampaignDuel) {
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
    <div onClick={event => controlSound(event.nativeEvent, 'click')}
      onChange={event => controlSound(event.nativeEvent, 'change')} data-screen={screen} data-primary-nav={primaryNav || undefined} data-table-kind={screen === 'table' || screen === 'result' ? tableKind : undefined}
      className={'app-shell' + (realm ? ' realm-shell' : '') + (screen === 'table' || (screen === 'live_online' && matchActive) ? ' arena-shell' : '')}
      style={{ '--accent': theme.accent, '--glow': theme.accentSoft } as CSSProperties}>
      <OfflineBanner />
      <Block style={[styles.safeRoot, !realm && { backgroundColor: theme.bgPrimary }]}>
        {screen !== 'table' && !(screen === 'live_online' && matchActive) && <AppHeader showBack={!isTab(screen)}
          glassActions={screen === 'home'} playerName={session?.player.display_name} onHome={goHome} onProfile={() => setScreen('profile')} />}

        {primaryNav && <BottomTabs screen={screen === 'campaign' ? 'home' : screen} onSelect={setScreen} />}

        {screen === 'home' && <HomeScreen notice={notice} seats={seats} session={session}
          onSetup={() => setScreen('practice_setup')} onReplay={() => setScreen('replay')} onCampaign={openCampaign}
          onShowRules={openRules} onOpenLobby={openLobby} />}
        {screen === 'campaign' && <Suspense fallback={<ScreenSkeleton label="Loading campaign" />}><CampaignScreen session={session} opening={campaignEntry.opening}
          chapter={campaignEntry.chapter} showSeason={campaignEntry.season} onDuel={startDuel} onStory={startStory} onOpenLobby={openLobby} /></Suspense>}

        {screen === 'challenge' && challengeCode && <ScrollRegion>
          <Suspense fallback={<ScreenSkeleton label="Loading challenge" />}><StoryChallenge code={challengeCode} onPlay={startStory} /></Suspense>
        </ScrollRegion>}

        {screen === 'practice_setup' && <Suspense fallback={<ScreenSkeleton label="Loading practice setup" />}><PracticeSetupScreen seats={seats} onSeats={setSeats}
          botLevel={botLevel} onBotLevel={setBotLevel} onStart={startPracticeGame} /></Suspense>}

        {screen === 'table' && <Suspense fallback={<ScreenSkeleton label="Loading table" />}><TableScreen theme={theme} game={game} tableKind={tableKind} duel={duel} showEvents={showEvents}
          onToggleEvents={() => setShowEvents(value => !value)} onLeave={() => leaveTable(tableKind === 'campaign' ? openCampaign : goHome)} onViewResult={() => setScreen('result')}
          onShowRules={openRules} /></Suspense>}

        {screen === 'result' && <Suspense fallback={<ScreenSkeleton label="Loading result" />}><ResultScreen game={game} session={session}
          duel={tableKind === 'campaign' ? duel : undefined} practice={tableKind === 'practice'}
          onDuel={startDuel} onNextChapter={next => showCampaign({ opening: next, season: false })}
          onStoryChapter={chapter => showCampaign({ chapter, season: false })}
          onStory={startStory} onPlayAgain={startPracticeGame} onCampaign={openCampaign} onHome={goHome} /></Suspense>}

        {screen === 'replay' && <ScrollRegion><main className="clover-page">
          <Suspense fallback={<ScreenSkeleton label="Loading replay" />}><Replay theme={sceneTheme} /></Suspense>
        </main></ScrollRegion>}
        {onlineOpened && <LobbyScreen theme={theme} sceneTheme={sceneTheme} active={screen === 'live_online'}
          session={session} setSession={setSession} matchActive={matchActive} onMatchActive={setMatchActive} onShowRules={openRules}
          onPractice={() => setScreen('practice_setup')} />}

        {isPlayerTab(screen) && <Suspense fallback={<ScreenSkeleton label="Loading screen" />}><PlayerTabScreen tab={screen} session={session} sceneTheme={sceneTheme}
          onOpenLobby={openLobby} onCampaign={() => showCampaign({ season: true })} /></Suspense>}

        {screen === 'profile' && <Suspense fallback={<ScreenSkeleton label="Loading profile" />}><ProfileScreen themeKey={themeKey} onTheme={setThemeKey}
          session={session} setSession={setSession} onOpenLobby={openLobby} onStory={startStory} /></Suspense>}

        {rulesOpened && <Suspense fallback={null}><RulesModal visible={showRules} onDismiss={() => setShowRules(false)}
          onTour={screen === 'home' ? () => { setShowRules(false); setGuideOpen(true); } : undefined} /></Suspense>}

      </Block>
      {guideOpen && screen === 'home' && <Suspense fallback={null}><GuideTour steps={HOME_GUIDE} onClose={closeGuide}
        onPlay={() => setScreen('practice_setup')} /></Suspense>}
      <DailyRewardPopup paused={atTable || screen === 'result' || (guideOpen && screen === 'home')} />
    </div>
    </PlayerTitles>
    </PlayerEquipment>
    </DailyLoginProvider>
  );
}
