import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadChampions } from '../api/finals';
import { titlesByPlayer } from '../helpers/finals';
import './finals.css';

const none: ReadonlyMap<string, string> = new Map();
const TitlesContext = createContext(none);

/** Loads the season title holders for a signed-in player. If that fails, names show without titles. */
export function PlayerTitles({ token, children }: { token?: string; children: ReactNode }) {
  const [titles, setTitles] = useState(none);
  useEffect(() => {
    if (!token) return;
    let live = true;
    loadChampions(token).then(champions => { if (live) setTitles(titlesByPlayer(champions)); }, () => {});
    return () => { live = false; };
  }, [token]);
  return <TitlesContext.Provider value={token ? titles : none}>{children}</TitlesContext.Provider>;
}

/** The title held by a player, to sit by their name. Renders nothing for everyone else. */
export function PlayerTitle({ playerId, title }: { playerId?: string | null; title?: string }) {
  const titles = useContext(TitlesContext);
  const held = title ?? (playerId ? titles.get(playerId) : undefined);
  return held ? <em className="player-title">{held}</em> : null;
}
