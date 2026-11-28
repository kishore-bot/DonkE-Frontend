import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { Narrate } from '../../commentary/components/Narrate';
import { MatchTable } from '../../table/components/MatchTable';
import { useLiveMatch } from '../hooks/useLiveMatch';
import { HandControls } from './HandControls';
import { OnlineResult } from './OnlineResult';
import { SeatList } from './SeatList';

export function LiveTable({ id, token, playerId, theme, onExit }: {
  id: string; token: string; playerId: string; theme: ThemeId; onExit: () => void;
}) {
  const { state, selected, setSelected, moment, connected, pending, error, submit, leave, reconnect } = useLiveMatch(id, token, onExit);
  const view = state?.view;
  const seat = state?.seats.findIndex(item => item.player_id === playerId);
  return <>
    <div className="actions"><p role="status">{state?.status === 'finished' ? 'Match complete' : connected ? 'Live match' : 'Connecting…'}</p><button onClick={leave}>Back to lobby</button></div>
    {error && state?.status !== 'finished' && <p className="error" role="alert">{error} {!connected && <button onClick={reconnect}>Reconnect</button>}</p>}
    {state?.status === 'active' && state.admission?.season_title && <p>{state.admission.season_title}</p>}
    {state && view && <>
      <SeatList seats={state.seats} view={view} />
      <MatchTable cards={moment?.event === 'vettu' ? moment.pile ?? view.table : view.table} moment={moment} version={state.version} theme={theme} />
      <Narrate moment={moment} />
      {state.status === 'finished' ? <OnlineResult id={id} token={token} theme={theme} />
        : <HandControls view={view} seat={seat} connected={connected} pending={pending} selected={selected}
          onSelect={setSelected} onPlay={submit} />}
    </>}
  </>;
}
