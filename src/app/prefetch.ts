import { lightNetwork } from '../shared/helpers/network';

/**
 * The deferred screens' code, loaded on demand. Calling one early warms the
 * browser cache, so the screen opens without a loading placeholder.
 */
export const loadCampaign = () => import('./screens/CampaignScreen');
export const loadOnline = () => import('../features/online/components/Online');
export const loadProfile = () => import('./screens/ProfileScreen');

/** After the home screen settles, fetch the screens players open next (not on a slow or metered link). */
export function prefetchLikelyScreens() {
  if (lightNetwork()) return;
  const warm = () => { void loadCampaign().catch(() => {}); void loadOnline().catch(() => {}); };
  const idle = (window as Partial<Window>).requestIdleCallback;
  if (idle) idle.call(window, warm, { timeout: 4000 });
  else globalThis.setTimeout(warm, 2500);
}
