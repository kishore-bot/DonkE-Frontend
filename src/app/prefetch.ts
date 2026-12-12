import { isLightConnection, lightNetwork, type Connection } from '../shared/helpers/network';

/**
 * The code of every screen the home page does not need, loaded on demand.
 * Each loader runs its import once and shares the promise, so `lazy()`, the
 * idle warm-up and the touch-intent warm-up all use the same download. A
 * failed download is forgotten so the next call tries again.
 */
function once<T>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  return () => pending ??= load().catch(failure => { pending = undefined; throw failure; });
}

export const loaders = {
  campaign: once(() => import('./screens/CampaignScreen')),
  online: once(() => import('../features/online/components/Online')),
  profile: once(() => import('./screens/ProfileScreen')),
  setup: once(() => import('./screens/PracticeSetupScreen')),
  table: once(() => import('./screens/TableScreen')),
  result: once(() => import('./screens/ResultScreen')),
  tabs: once(() => import('./screens/PlayerTabScreen')),
  replay: once(() => import('../features/replay/components/Replay')),
  rules: once(() => import('./components/RulesModal')),
  guide: once(() => import('../features/guide/components/GuideTour')),
  challenge: once(() => import('../features/story/components/StoryChallenge')),
};
export type Warmable = keyof typeof loaders;

/** What a player is most likely to open next from the home screen, in the order to fetch it. */
export const IDLE_WARM: readonly Warmable[] = ['setup', 'table', 'rules', 'campaign', 'online', 'replay', 'result'];

/**
 * Whether to download code the player has not asked for yet. Never on a slow
 * (2G/3G) or metered link: the player pays for those bytes, and the screen
 * still loads on demand.
 */
export const mayPrefetch = (connection?: Connection) => !isLightConnection(connection);

/** Starts loading a screen's code, unless the link is slow. Failures are ignored. */
export function warm(target: Warmable) {
  if (lightNetwork()) return;
  void loaders[target]().catch(() => {});
}

/** After the home screen settles, fetch the screens players open next, one at a time. */
export function prefetchLikelyScreens(targets: readonly Warmable[] = IDLE_WARM) {
  if (lightNetwork()) return;
  const idle = (window as Partial<Window>).requestIdleCallback;
  const queue = [...targets];
  const next = () => {
    const target = queue.shift();
    if (!target) return;
    void loaders[target]().catch(() => {}).finally(() => schedule());
  };
  const schedule = () => {
    if (!queue.length) return;
    if (idle) idle.call(window, next, { timeout: 4000 });
    else globalThis.setTimeout(next, 1200);
  };
  schedule();
}
