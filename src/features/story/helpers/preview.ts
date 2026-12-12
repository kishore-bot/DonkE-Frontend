/** The season pack the development-only Royal Trials preview shows (`?season-preview=`). */
export const ROYAL_TRIALS_PACK = 'royal-trials-v1';

export function isRoyalTrialsPreview() {
  return import.meta.env.DEV && new URLSearchParams(location.search).get('season-preview') === ROYAL_TRIALS_PACK;
}
