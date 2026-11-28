import { lazy, Suspense, useState, useEffect } from 'react';
import { Block, ScrollRegion, Text, RulesDialog } from './components/WebLayout';
import { LinearGradient } from './components/LinearGradient';
import { TABLE_THEMES } from './theme/tableThemes';
import { bindSession, followOtherTabs, savedSession } from '../../shared/session';
import { me } from '../online/api';
import {
  ExpressivePressable,
  CredGlassCard,
  NeoRecessedWell,
  CredActionButton,
  PlayingCard,
} from './components/NeoGlassUI';
import { browserInvite } from '../online/invite';
import { usePractice } from '../practice/usePractice';
import { notice } from '../../app/platformApi';
import { suits, cardKey } from '../../domain/match';
import { Replay } from '../replay/Replay';
import { MatchTable } from '../table/MatchTable';
import { Narrate } from '../commentary/Narrate';
import '../../app/style.css';
import { Coach } from '../coach/Coach';
import { Progress } from '../progress/Progress';
import { Friends } from '../friends/Friends';
import { Account } from '../profile/Account';
import { SeasonPanel } from '../season/SeasonPanel';
import { ShareChallenge, StoryChallenge } from '../story/StoryChallenge';
import { storyRouteLabels } from '../../domain/match';
import { SeasonCollection } from '../story/Collection';
import { StoryScene } from '../story/StoryScene';
import { StoryCoach } from '../story/StoryCoach';
import { StandoutStrike } from '../story/StandoutStrike';
import { SceneCue } from '../story/SceneCue';
import { ResumeStory } from '../story/Campaign';
import { PendingAwakening, StoryReceipt } from '../story/StoryProgress';
import './approved.css';
import './player-features.css';
import { styles } from './styles';

const Stage = lazy(() => import('../home/Stage'));
const Online = lazy(() => import('../online/Online').then(module => ({ default: module.Online })));
const rankLabels = { Ace: 'A', King: 'K', Queen: 'Q', Jack: 'J', Ten: '10', Nine: '9', Eight: '8', Seven: '7', Six: '6', Five: '5', Four: '4', Three: '3', Two: '2' };

export default function App() {
  const [challengeCode] = useState(() => new URLSearchParams(location.search).get('challenge'));
  const [screen, setScreen] = useState(() => {
    if (challengeCode) return 'challenge';
    return browserInvite(location) ? 'live_online' : 'home';
  });
  const [themeKey, setThemeKey] = useState(() => { const saved = localStorage.getItem('donke-approved-theme'); return Object.hasOwn(TABLE_THEMES, saved) ? saved : 'kalari_crimson'; });
  const theme = TABLE_THEMES[themeKey];

  // Restored from storage so a reload keeps the player signed in. See shared/session.
  const [session, setSession] = useState(savedSession);
  useEffect(() => bindSession(session, setSession), [session]);
  useEffect(() => followOtherTabs(setSession), []);
  const restoredPlayer = session?.player.id;
  useEffect(() => {
    if (!restoredPlayer) return;
    // Refreshes the saved profile; an expired session renews or signs out through the request layer.
    void me(savedSession()?.access_token ?? '').then(player => setSession(current => current?.player.id === player.id ? { ...current, player } : current)).catch(() => {});
  }, [restoredPlayer]);
  const [onlineOpened, setOnlineOpened] = useState(screen === 'live_online');
  function openLobby() { setOnlineOpened(true); setScreen('live_online'); }

  const [noticeMsg, setNoticeMsg] = useState('');
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [action, setAction] = useState(0);
  const game = usePractice();
  const browserTheme = themeKey === 'kalari_crimson' ? 'crimson' : 'tempest';
  const view = game.session?.view;
  const legalCards = new Set(view?.legal_moves.map(cardKey));
  const orderedHand = view ? [
    ...view.hand.filter(card => legalCards.has(cardKey(card))),
    ...view.hand.filter(card => !legalCards.has(cardKey(card))),
  ] : [];
  useEffect(() => { void notice().then(data => setNoticeMsg(data.message)).catch(() => {}); }, []);
  useEffect(() => { localStorage.setItem('donke-approved-theme', themeKey); }, [themeKey]);

  const [seats, setSeats] = useState(4);
  const [botLevel, setBotLevel] = useState('Medium');


  const [showEventsDrawer, setShowEventsDrawer] = useState(false);
  const tableMoment = game.session?.events.findLast(event => ['vettu', 'player_escaped', 'trick_discarded'].includes(event.event));

  function startPracticeGame() {
    setScreen('table');
    void game.start(seats, botLevel.toLowerCase());
  }

  function startStory(entry) {
    setScreen('table');
    void game.startStory(entry);
  }

  const storyAttempt = game.session && 'rival' in game.session ? game.session : undefined;
  const narrationMoment = game.session?.events.findLast(event => ['vettu', 'player_escaped', 'game_finished'].includes(event.event));
  const playerStrike = narrationMoment?.event === 'vettu' && narrationMoment.cutter === 0;
  useEffect(() => {
    if (screen === 'table' && storyAttempt?.view.outcome) setScreen('result');
  }, [screen, storyAttempt]);
  const showBottomTabs = ['home', 'coach', 'progress', 'friends', 'profile'].includes(
    screen
  );

  return (
    <div className="approved-shell" style={{ "--accent": theme.accent, "--glow": theme.accentSoft }}><Block style={[styles.safeRoot, { backgroundColor: theme.bgPrimary }]}>

      {screen !== 'table' && (
        <Block style={styles.topHeader}>
          <Block style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {!showBottomTabs && (
              <ExpressivePressable onPress={() => setScreen('home')}>
                <Block
                  style={[
                    styles.backChip,
                    { backgroundColor: theme.bgElevated, borderColor: theme.glassBorder },
                  ]}
                >
                  <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>
                    ← Home
                  </Text>
                </Block>
              </ExpressivePressable>
            )}
            <Text style={[styles.brandTitle, { color: theme.textPrimary }]}>
              Donk<Text style={{ color: theme.accent }}>E</Text>
            </Text>
          </Block>

          <ExpressivePressable onPress={() => setScreen('profile')}>
            <Block
              style={[
                styles.mmrPill,
                { backgroundColor: theme.bgElevated, borderColor: theme.glassBorder },
              ]}
            >
              <Text style={[styles.mmrText, { color: theme.secondary }]}>
                Profile
              </Text>
            </Block>
          </ExpressivePressable>
        </Block>
      )}

      {screen === 'home' && (
        <ScrollRegion contentStyle={styles.scrollBody}>
          {noticeMsg && <CredGlassCard theme={theme} style={styles.noticeBanner}>
            <Block style={[styles.liveDot, { backgroundColor: theme.accent }]} />
            <Text style={[styles.noticeText, { color: theme.textPrimary }]}>{noticeMsg}</Text>
          </CredGlassCard>}

          <CredGlassCard theme={theme} highlighted style={styles.heroFrame}>
            <img className="approved-hero-art" src={'/art/' + browserTheme + '.webp'} alt="" />
            {showModel && <div className="approved-arena">
              <Suspense fallback={null}><Stage key={browserTheme} theme={browserTheme} hero
                action={action > 0} signature={action} /></Suspense>
            </div>}
            <div className="approved-preview-actions">
              <button onClick={() => setShowModel(!showModel)}>{showModel ? 'Artwork' : '3D preview'}</button>
              {showModel && <button onClick={() => setAction(value => value + 1)}>Play animation</button>}
            </div>
            <Block style={[styles.floatingAce, { borderColor: theme.accent }]}>
              <Text style={styles.floatingAceRank}>A</Text>
              <Text style={styles.floatingAceSuit}>♠</Text>
            </Block>

            <Block
              style={[
                styles.heroGlassOverlay,
                {
                  backgroundColor: theme.glassBg,
                  borderColor: theme.glassBorder,
                },
              ]}
            >
              <Text style={[styles.heroSub, { color: theme.accentGlow }]}>
                {theme.heroBadge}
              </Text>
              <Text style={styles.heroMain}>{theme.heroTitle}</Text>
              <Block style={styles.manaTrack}>
                <Block
                  style={[
                    styles.manaFill,
                    { backgroundColor: theme.accent, width: '92%' },
                  ]}
                />
              </Block>
              <Text style={styles.manaCaption}>
                POWER OUTPUT: {theme.manaLabel}
              </Text>
            </Block>
          </CredGlassCard>

          <CredActionButton
            theme={theme}
            title="Play vs bots"
            badge="INSTANT DEMO"
            subtitle={`You + ${seats - 1} Clover Bots · No sign-in needed`}
            onPress={() => setScreen('practice_setup')}
          />

          <Block style={{ marginTop: 12 }}>
            <CredActionButton
              theme={theme}
              primary={false}
              title="Watch a sample match"
              subtitle="Server events · Strikes & escapes"
              rightIcon="OPEN"
              onPress={() => {
                setScreen('replay');
              }}
            />
          </Block>

          {session && <ResumeStory key={session.player.id} token={session.access_token}
            onResume={() => startStory({ resumeToken: session.access_token })} />}
          {session && <PendingAwakening key={session.player.id} token={session.access_token} />}
          <SeasonPanel session={session} onStory={startStory} />

          <ExpressivePressable
            onPress={() => setShowRulesModal(true)}
            style={{ alignSelf: 'center', marginBlock: 14 }}
          >
            <Text style={[styles.howToLink, { color: theme.secondary }]}>
              How to play DonkE (60-sec rules) →
            </Text>
          </ExpressivePressable>

          <Text style={[styles.sectionEyebrow, { color: theme.textMuted }]}>
            MAIN EVENTS · POWER SYSTEM
          </Text>
          <Block style={styles.eventRow}>
            {[
              { title: theme.strikeLabel, sub: 'Off-suit cut' },
              { title: '4-LEAF ESCAPE', sub: '0 Cards Win' },
              { title: 'DONKEY VOID', sub: 'Last Seat' },
            ].map((ev, i) => (
              <CredGlassCard key={i} theme={theme} style={styles.eventMiniCard}>
                <Text style={[styles.eventTitle, { color: theme.textPrimary }]}>
                  {ev.title}
                </Text>
                <Text style={[styles.eventSub, { color: theme.accentGlow }]}>
                  {ev.sub}
                </Text>
              </CredGlassCard>
            ))}
          </Block>

          <CredGlassCard theme={theme} style={{ marginTop: 14 }}>
            <Block style={styles.rowBetween}>
              <Block style={{ flex: 1 }}>
                <Text style={[styles.cardHeading, { color: theme.textPrimary }]}>
                  Play online
                </Text>
                <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                  Classic, Ranked MMR & Private Squad Rooms
                </Text>
              </Block>
              <ExpressivePressable
                onPress={openLobby}
              >
                <Block
                  style={[
                    styles.smallPillBtn,
                    { backgroundColor: theme.accentSoft, borderColor: theme.accent },
                  ]}
                >
                  <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>
                    {session ? 'Enter lobby' : 'Sign in'}
                  </Text>
                </Block>
              </ExpressivePressable>
            </Block>
          </CredGlassCard>
        </ScrollRegion>
      )}

      {screen === 'challenge' && challengeCode && <ScrollRegion contentStyle={styles.scrollBody}>
        <StoryChallenge code={challengeCode} onPlay={startStory} />
      </ScrollRegion>}

      {screen === 'practice_setup' && (
        <ScrollRegion contentStyle={styles.scrollBody}>
          <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
            Practice setup
          </Text>
          <Text style={[styles.cardSub, { color: theme.textMuted }]}>
            Authoritative Rust rules engine
          </Text>

          <CredGlassCard theme={theme} style={{ marginTop: 16 }}>
            <Text style={[styles.sectionEyebrow, { color: theme.textMuted }]}>
              TOTAL SEATS
            </Text>
            <Block style={styles.chipRow}>
              {[3, 4, 5].map((count) => {
                const active = seats === count;
                return (
                  <ExpressivePressable
                    key={count}
                    onPress={() => setSeats(count)}
                    containerStyle={{ flex: 1 }}
                  >
                    <NeoRecessedWell
                      theme={theme}
                      style={[
                        styles.selectChip,
                        active && {
                          borderColor: theme.accent,
                          backgroundColor: theme.accentSoft,
                        },
                      ]}
                    >
                      <Text style={{ color: theme.textPrimary, fontWeight: '900' }}>
                        {count} Seats
                      </Text>
                      <Text style={{ color: theme.textMuted, fontSize: 11 }}>
                        You + {count - 1} bots
                      </Text>
                    </NeoRecessedWell>
                  </ExpressivePressable>
                );
              })}
            </Block>

            <Text
              style={[
                styles.sectionEyebrow,
                { color: theme.textMuted, marginTop: 18 },
              ]}
            >
              BOT DIFFICULTY
            </Text>
            <Block style={styles.chipRow}>
              {['Easy', 'Medium', 'Hard'].map((lvl) => {
                const active = botLevel === lvl;
                return (
                  <ExpressivePressable
                    key={lvl}
                    onPress={() => setBotLevel(lvl)}
                    containerStyle={{ flex: 1 }}
                  >
                    <NeoRecessedWell
                      theme={theme}
                      style={[
                        styles.selectChip,
                        active && {
                          borderColor: theme.accent,
                          backgroundColor: theme.accentSoft,
                        },
                      ]}
                    >
                      <Text style={{ color: theme.textPrimary, fontWeight: '900' }}>
                        {lvl}
                      </Text>
                    </NeoRecessedWell>
                  </ExpressivePressable>
                );
              })}
            </Block>
          </CredGlassCard>

          <Block style={{ marginTop: 22 }}>
            <CredActionButton
              theme={theme}
              title="Start practice"
              subtitle={`You + ${seats - 1} bots · ${botLevel} AI`}
              onPress={startPracticeGame}
            />
          </Block>
        </ScrollRegion>
      )}

      {screen === 'table' && <Block style={[styles.tableContainer, { backgroundColor: theme.tableFelt }]}>
        <Block style={styles.tableTopBar}>
          <Text style={{ color: theme.textPrimary, fontWeight: '900' }}>{storyAttempt ? 'STORY DUEL' : 'PRACTICE · RUST ENGINE'}</Text>
          <Block style={{ flexDirection: 'row', gap: 8 }}>
            <ExpressivePressable onPress={() => setShowEventsDrawer(value => !value)}><Text style={[styles.tableTinyBtn, { color: theme.textPrimary }]}>Events</Text></ExpressivePressable>
            <ExpressivePressable onPress={() => setScreen('home')}><Text style={[styles.tableTinyBtn, { color: '#ffc0c8' }]}>Leave</Text></ExpressivePressable>
          </Block>
        </Block>
        {game.error && <Text style={{ color: '#ffb5bd', padding: 12 }}>{game.error}</Text>}
        {!view ? <Text style={{ color: theme.textPrimary, padding: 14 }}>{game.busy ? 'Dealing cards…' : 'Practice is unavailable'}</Text> : <>
          <Block style={styles.opponentsRow}>
            {view.card_counts.slice(1).map((count, index) => <Block key={index} style={styles.opponentSeat}>
              <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>{storyAttempt?.rival ?? 'Bot ' + (index + 1)}</Text>
              <Text style={{ color: theme.secondary }}>{view.escape_order.includes(index + 1) ? 'Escaped' : count + ' cards'}</Text>
            </Block>)}
          </Block>
          <Block style={styles.centerTrickArena}>
            <div style={{ width: '100%' }}><MatchTable cards={tableMoment?.event === 'vettu' ? tableMoment.pile ?? view.table : view.table} theme={browserTheme}
              moment={tableMoment}
              version={view.version} /></div>
            {storyAttempt && tableMoment?.event === 'vettu' && tableMoment.cutter === 0 && <div className="season-preview">
              <StoryScene scene={storyAttempt} signature={view.version} />
            </div>}
            {storyAttempt?.objective && <p className="story-progress">
              {storyRouteLabels[storyAttempt.objective.route]} · {storyAttempt.objective.count} recorded
            </p>}
            {storyAttempt?.rival_memory && <p className="story-progress">
              Rival remembers move {storyAttempt.rival_memory.move} from your previous duel · {storyAttempt.rival_intent}
            </p>}
            {storyAttempt && playerStrike
              ? <SceneCue key={view.version} attempt={storyAttempt} scene="strike" event={narrationMoment} />
              : <Narrate moment={narrationMoment} />}
          </Block>
          {showEventsDrawer && <Block style={styles.eventsOverlay}>{game.session.events.map((event, index) =>
            <Text key={index} style={{ color: theme.textPrimary }}>{event.event === 'vettu' ? 'Strike' : event.event.replaceAll('_', ' ')}</Text>)}</Block>}
          <Block style={[styles.bottomHandDock, { backgroundColor: theme.bgElevated, borderColor: theme.glassBorder }]}>
            {view.outcome ? <CredActionButton theme={theme} title="View result" onPress={() => setScreen('result')} /> : <>
              <Block style={styles.rowBetween}>
                <Text style={{ color: theme.secondary, fontWeight: '900' }}>{view.version === 0 ? 'Open with the Ace of spades' : view.turn === 0 ? 'Your turn · ' + legalCards.size + ' playable' : 'Waiting for the table'}</Text>
                <ExpressivePressable disabled={game.busy || Boolean(game.pending)} onPress={game.askHint}>
                  <Text style={{ color: '#34D399', fontWeight: '800' }}>Hint</Text>
                </ExpressivePressable>
              </Block>
              {storyAttempt?.can_call_strike && <label className="strike-call">
                <input type="checkbox" checked={game.callStrike} disabled={game.busy || Boolean(game.pending)}
                  onChange={event => game.setCallStrike(event.target.checked)} /> Call your Strike before leading
              </label>}
              {game.session.events.some(event => event.event === 'strike_call_resolved') && <p className="strike-call" role="status">
                {game.session.events.find(event => event.event === 'strike_call_resolved').success ? 'Strike call landed' : 'Strike call missed'}
              </p>}
              <ScrollRegion horizontal contentStyle={{ gap: 10, paddingBlock: 16 }}>
                {orderedHand.map(card => {
                  const key = cardKey(card);
                  const legal = legalCards.has(key);
                  return <PlayingCard key={key} label={key} rank={rankLabels[card.rank] || card.rank} suit={suits[card.suit]}
                    playable={legal} selected={game.selected && cardKey(game.selected) === cardKey(card)}
                    onPress={legal && !game.busy && !game.pending ? () => game.setSelected(card) : undefined} />;
                })}
              </ScrollRegion>
              <CredActionButton theme={theme} title={game.pending ? 'Retry move' : 'Play card'}
                disabled={game.busy || (!game.pending && !game.selected)} onPress={game.submit} />
              {game.pending && !game.busy && <CredActionButton theme={theme} primary={false} title="Refresh table" onPress={game.resync} />}
            </>}
          </Block>
        </>}
      </Block>}

      {screen === 'result' && <ScrollRegion contentStyle={styles.scrollBody}>
        <CredGlassCard theme={theme} highlighted>
          <Text style={[styles.heroSub, { color: theme.accentGlow }]}>{storyAttempt ? 'STORY RESULT' : 'PRACTICE RESULT'}</Text>
          <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
            {view?.outcome?.reason === 'all_safe' ? 'Everyone escaped' : view?.outcome?.reason === 'donkey' && view.outcome.seat === 0 ? 'You were the Donkey' : view?.escape_order.includes(0) ? 'You escaped' : 'Match finished'}
          </Text>
          {storyAttempt?.chapter_title && <Text style={[styles.cardSub, { color: theme.textMuted }]}>{storyAttempt.chapter_title}</Text>}
          {storyAttempt && view?.escape_order.includes(0) && <div className="season-preview">
            <StoryScene scene={storyAttempt} signature={view.version} motion="victory" />
            <SceneCue attempt={storyAttempt} scene="victory" />
          </div>}
          {storyAttempt && <StoryReceipt attempt={storyAttempt} token={session?.access_token} challenge={Boolean(game.story?.comparison)} archived={Boolean(game.story?.archive)} />}
        </CredGlassCard>
        {storyAttempt && game.story?.comparison && <section className="season-panel">
          <h2>Challenge comparison</h2>
          <p>Shared result · {game.story.comparison.escaped ? 'Escaped' : 'Caught'} · {game.story.comparison.plays} card plays</p>
          <p>Your result · {view.escape_order.includes(0) ? 'Escaped' : 'Caught'} · {view.version} card plays</p>
        </section>}
        {storyAttempt?.rewards_eligible && session && <StandoutStrike key={storyAttempt.game_id} attempt={storyAttempt} token={session.access_token} />}
        {storyAttempt && <ShareChallenge attempt={storyAttempt} />}
        {storyAttempt && <StoryCoach attempt={storyAttempt} />}
        <Block style={{ marginTop: 16, gap: 12 }}>
          <CredActionButton theme={theme} title={storyAttempt ? 'Rematch rival' : 'Play again'}
            onPress={game.story ? () => startStory(game.story) : startPracticeGame} />
          <CredActionButton theme={theme} primary={false} title="Home" onPress={() => setScreen('home')} />
        </Block>
      </ScrollRegion>}

      {screen === 'replay' && <ScrollRegion contentStyle={styles.scrollBody}><Replay theme={browserTheme} /></ScrollRegion>}
      {onlineOpened && <Block style={{ display: screen === 'live_online' ? 'flex' : 'none', flex: 1 }}>
        <ScrollRegion contentStyle={styles.scrollBody}>
          <Suspense fallback={<Text style={{ color: theme.textPrimary }}>Loading lobby…</Text>}>
            <Online key={session?.player.id ?? 'guest'} theme={browserTheme} active={screen === 'live_online'}
              session={session} setSession={setSession} />
          </Suspense>
        </ScrollRegion>
      </Block>}

      {['coach', 'progress', 'friends'].includes(screen) && <ScrollRegion contentStyle={styles.scrollBody}>
        {!session ? <section className="player-feature">
          <h1>{{ coach: 'Grimoire Coach', progress: 'Progress', friends: 'Friends & parties' }[screen]}</h1>
          <div className="panel"><p>Sign in to use this feature.</p><button onClick={openLobby}>Sign in</button></div>
        </section> : screen === 'coach' ? <Coach token={session.access_token} />
          : screen === 'progress' ? <Progress token={session.access_token} playerId={session.player.id} theme={browserTheme} />
          : <Friends token={session.access_token} playerId={session.player.id} openLobby={openLobby} openStory={() => setScreen('home')} />}
      </ScrollRegion>}

      {screen === 'profile' && (
        <ScrollRegion contentStyle={styles.scrollBody}>
          <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
            Profile & Table Theme
          </Text>

          <div className="player-account"><Account session={session} setSession={setSession} signIn={openLobby} /></div>
          {session && <SeasonCollection key={session.player.id} token={session.access_token} onStory={startStory} />}

          <CredGlassCard theme={theme} highlighted style={{ marginTop: 14 }}>
            <Text style={[styles.cardHeading, { color: theme.textPrimary }]}>
              Table Theme
            </Text>
            <Text style={[styles.cardSub, { color: theme.textMuted }]}>
              Switch the entire app palette, aura & power system theme
            </Text>

            <Block style={{ marginTop: 12, gap: 10 }}>
              {Object.values(TABLE_THEMES).map((item) => {
                const active = themeKey === item.id;
                return (
                  <ExpressivePressable
                    key={item.id}
                    onPress={() => setThemeKey(item.id)}
                  >
                    <NeoRecessedWell
                      theme={theme}
                      style={[
                        styles.rowBetween,
                        active && {
                          borderColor: item.accent,
                          backgroundColor: item.accentSoft,
                        },
                      ]}
                    >
                      <Block>
                        <Text
                          style={{ color: theme.textPrimary, fontWeight: '900' }}
                        >
                          {item.name}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                          {item.subtitle}
                        </Text>
                      </Block>
                      <Text
                        style={{
                          color: active ? item.accentGlow : theme.textMuted,
                          fontWeight: '900',
                        }}
                      >
                        {active ? 'ACTIVE' : 'SELECT'}
                      </Text>
                    </NeoRecessedWell>
                  </ExpressivePressable>
                );
              })}
            </Block>
          </CredGlassCard>

          <CredGlassCard theme={theme} style={{ marginTop: 14 }}>
            <Text style={[styles.cardHeading, { color: theme.textPrimary }]}>
Commentary
            </Text>
            <Text style={{ color: theme.textMuted, marginTop: 6 }}>
              English audio when available, with Japanese fallback and English captions.
            </Text>
          </CredGlassCard>
        </ScrollRegion>
      )}

      <RulesDialog visible={showRulesModal} onDismiss={() => setShowRulesModal(false)}>
        <Block style={styles.modalContent}>
          <CredGlassCard theme={theme} highlighted style={{ width: '90%' }}>
            <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
              How to play DonkE
            </Text>
            <Text style={[styles.bodyText, { color: theme.textMuted, marginTop: 10 }]}>
              1. Player with Ace of Spades (A♠) leads the first trick.{'\n'}
              2. Everyone must follow the led suit if they have it.{'\n'}
              3. Strike. If you have no cards of the led suit, play any
              other suit. The highest card of the led suit picks up the
              entire center pile!{'\n'}
              4. Empty your hand to escape. The last player holding cards is the
              Donkey.
            </Text>
            <Block style={{ marginTop: 16 }}>
              <CredActionButton
                theme={theme}
                title="Got it"
                onPress={() => setShowRulesModal(false)}
              />
            </Block>
          </CredGlassCard>
        </Block>
      </RulesDialog>

      {showBottomTabs && (
        <Block
          style={[
            styles.bottomTabBar,
            {
              backgroundColor: theme.glassBg,
              borderColor: theme.glassBorder,
            },
          ]}
        >
          {[
            { id: 'home', label: 'Play' },
            { id: 'coach', label: 'Coach' },
            { id: 'progress', label: 'Progress' },
            { id: 'friends', label: 'Friends' },
            { id: 'profile', label: 'Profile' },
          ].map((tab) => {
            const active = screen === tab.id;
            return (
              <ExpressivePressable
                key={tab.id}
                onPress={() => setScreen(tab.id)}
                pressed={active}
                containerStyle={styles.tabButton}
              >
                <Block
                  style={[
                    styles.tabItem,
                    active && { backgroundColor: theme.accentSoft },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? theme.accentGlow : theme.textMuted,
                      fontWeight: active ? '900' : '700',
                      fontSize: 12,
                    }}
                  >
                    {tab.label}
                  </Text>
                </Block>
              </ExpressivePressable>
            );
          })}
        </Block>
      )}
    </Block></div>
  );
}
