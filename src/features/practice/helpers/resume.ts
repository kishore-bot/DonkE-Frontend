import type { CampaignDuel, StoryAttempt, StoryEntry } from '../../story/types';
import type { Practice } from '../types';

/**
 * The table in progress, kept in sessionStorage. A phone that locks or
 * switches apps may discard the tab; sessionStorage survives that reload in the
 * same tab, so the player comes back to their match instead of the home screen.
 * Cleared when they leave the table.
 */
export type SavedTable = {
  kind: 'practice' | 'story' | 'campaign';
  session: Practice | StoryAttempt;
  duel?: CampaignDuel;
  story?: StoryEntry;
};

const KEY = 'donke.table';

export function saveTable(table: SavedTable) {
  // Only what is needed to ask the server for the latest position.
  const { events: _events, ...session } = table.session;
  try { sessionStorage.setItem(KEY, JSON.stringify({ ...table, session: { ...session, events: [] } })); }
  catch { /* Private mode with storage off: resume is unavailable. */ }
}

export function savedTable(): SavedTable | undefined {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return undefined;
    const value = JSON.parse(raw) as SavedTable;
    const session = value?.session as Partial<Practice> | undefined;
    if (!['practice', 'story', 'campaign'].includes(value?.kind) || typeof session?.game_id !== 'string'
      || typeof session.access_token !== 'string' || typeof session.view !== 'object') return undefined;
    return value;
  } catch {
    return undefined;
  }
}

export function forgetTable() {
  try { sessionStorage.removeItem(KEY); }
  catch { /* nothing saved */ }
}
