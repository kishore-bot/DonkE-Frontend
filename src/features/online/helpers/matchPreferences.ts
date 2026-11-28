export type HandOrder = 'ascending' | 'descending' | 'custom';
export type HandPreferences = { order: HandOrder; custom: string[] };

function read(scope: 'localStorage' | 'sessionStorage', key: string) {
  try { return window[scope].getItem(key); } catch { return null; }
}

function write(scope: 'localStorage' | 'sessionStorage', key: string, value: string | null) {
  try {
    if (value === null) window[scope].removeItem(key);
    else window[scope].setItem(key, value);
  } catch { /* Storage may be disabled. The match remains playable. */ }
}

export const shouldResumeMatch = (playerId?: string) =>
  Boolean(playerId && read('sessionStorage', 'donke.live-player') === playerId);

export const rememberLiveMatch = (playerId: string) => write('sessionStorage', 'donke.live-player', playerId);

export function clearLiveMatch(playerId: string) {
  if (shouldResumeMatch(playerId)) write('sessionStorage', 'donke.live-player', null);
}

export function readHandPreferences(playerId: string, gameId: string): HandPreferences {
  const initial: HandPreferences = { order: 'ascending', custom: [] };
  const stored = read('localStorage', 'donke.hand.' + playerId);
  if (!stored) return initial;
  try {
    const value = JSON.parse(stored);
    if (value?.gameId === gameId && ['ascending', 'descending', 'custom'].includes(value.order)
      && Array.isArray(value.custom) && value.custom.every((key: unknown) => typeof key === 'string')) {
      return { order: value.order, custom: value.custom };
    }
  } catch { /* An old or invalid entry falls back to the opening order. */ }
  return initial;
}

export const saveHandPreferences = (playerId: string, gameId: string, preferences: HandPreferences) =>
  write('localStorage', 'donke.hand.' + playerId, JSON.stringify({ gameId, ...preferences }));

export const readCommentary = (playerId: string) => read('localStorage', 'donke.commentary.' + playerId) === 'on';
export const saveCommentary = (playerId: string, enabled: boolean) =>
  write('localStorage', 'donke.commentary.' + playerId, enabled ? 'on' : null);
