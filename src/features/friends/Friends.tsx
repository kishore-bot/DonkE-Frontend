import { useEffect, useState } from 'react';
import { SquadFinale } from './SquadFinale';
import { useApiAction } from '../../shared/useApiAction';
import { headToHead, loadSocial, socialCommand, type Record as MatchRecord } from './api';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function Friends({ token, playerId, openLobby, openStory }: { token: string; playerId: string; openLobby: () => void; openStory: () => void }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof loadSocial>>>();
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [friendId, setFriendId] = useState('');
  const [notice, setNotice] = useState('');
  const [records, setRecords] = useState(() => new Map<string, MatchRecord>());
  const { run, busy, error } = useApiAction();

  useEffect(() => {
    let active = true;
    loadSocial(token).then(value => { if (active) setData(value); }).catch(failure => {
      if (active) setLoadError(failure.message);
    });
    return () => { active = false; };
  }, [token, retry]);

  function mutate(path: string, method = 'POST', message = 'Saved') {
    void run(async () => {
      setNotice('');
      await socialCommand(token, path, method);
      setData(await loadSocial(token));
      setNotice(message);
    });
  }

  if (!data) return <section className="player-feature"><h1>Friends</h1>
    {loadError ? <><p role="alert">{loadError}</p><button onClick={() => { setLoadError(''); setRetry(value => value + 1); }}>Retry</button></> : <p role="status">Loading friends…</p>}
  </section>;

  const leader = data.party?.leader_id === playerId;
  return <section className="player-feature">
    <h1>Friends & parties</h1>
    <section className="panel">
      <h2>Friends</h2>
      <form onSubmit={event => {
        event.preventDefault();
        const id = friendId.trim();
        if (!uuid.test(id)) return;
        mutate('/friends/' + id, 'POST', 'Friend request sent');
      }}>
        <label>Player ID<input value={friendId} onChange={event => setFriendId(event.target.value)} maxLength={36} required /></label>
        <button disabled={busy || !uuid.test(friendId.trim())}>Send friend request</button>
      </form>
      {data.friends.length ? <ul className="player-list">{data.friends.map(({ player, status, online }) => {
        const key = encodeURIComponent(player.id);
        const record = records.get(player.id);
        return <li key={player.id} className="player-stack">
          <span><strong>{player.display_name}</strong><small>{status === 'friends' ? (online ? 'Online' : 'Offline') : status === 'incoming' ? 'Incoming request' : 'Request sent'}</small></span>
          <div className="player-actions">
            {status === 'incoming' && <button disabled={busy} onClick={() => mutate('/friends/' + key, 'PUT')}>Accept</button>}
            {status === 'friends' && <>
              <button disabled={busy} onClick={() => void run(async () => {
                const result = await headToHead(token, player.id);
                setRecords(previous => new Map(previous).set(player.id, result));
              })}>Head-to-head</button>
              {leader && <button disabled={busy} onClick={() => mutate('/parties/invite/' + key, 'POST', 'Party invite sent')}>Invite to party</button>}
            </>}
            <button disabled={busy} onClick={() => mutate('/friends/' + key, 'DELETE')}>{status === 'friends' ? 'Remove' : 'Dismiss'}</button>
            <button disabled={busy} onClick={() => {
              if (window.confirm('Block ' + player.display_name + '? This removes the friendship and pending invites.')) mutate('/blocks/' + key);
            }}>Block</button>
          </div>
          <details><summary>Report player</summary>
            <form onSubmit={event => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              void run(async () => {
                setNotice('');
                await socialCommand(token, '/reports', 'POST', {
                  player_id: player.id, reason: fields.get('reason'), note: String(fields.get('note') ?? '').trim() || null,
                });
                setNotice('Report submitted.');
              });
            }}>
              <label>Reason<select name="reason"><option value="abuse">Abuse</option><option value="cheating">Cheating</option>
                <option value="afk">Away from game</option><option value="name">Name</option><option value="other">Other</option></select></label>
              <label>Note<input name="note" maxLength={300} /></label>
              <button disabled={busy}>Submit report</button>
            </form>
          </details>
          {record && <p>{record.games} games · {record.ahead} ahead · {record.behind} behind · {record.tied} tied</p>}
        </li>;
      })}</ul> : <p>No friends or requests yet.</p>}
    </section>
    <section className="panel">
      <h2>Party</h2>
      {data.party ? <>
        <ul>{data.party.members.map(member => <li key={member.id}>{member.display_name}{member.id === data.party?.leader_id ? ' · Leader' : ''}</li>)}</ul>
        <div className="player-actions">
          {leader && <button disabled={busy} onClick={() => void run(async () => {
            await socialCommand(token, '/parties/queue');
            openLobby();
          })}>Queue together</button>}
          <button disabled={busy} onClick={() => mutate('/parties/leave')}>Leave party</button>
        </div>
      </> : <button disabled={busy} onClick={() => mutate('/parties')}>Create party</button>}
      {data.invites.length > 0 && <ul className="player-list">{data.invites.map(id => <li key={id}>
        <span>Party invite {id.slice(0, 8)}</span><button disabled={busy} onClick={() => mutate('/parties/' + encodeURIComponent(id) + '/join')}>Join party</button>
      </li>)}</ul>}
    </section>
    <SquadFinale key={playerId} token={token} canEnroll={leader && (data.party?.members.length ?? 0) >= 2} openStory={openStory} />
    {data.rooms.length > 0 && <section className="panel"><h2>Room invites</h2>
      <ul className="player-list">{data.rooms.map(room => <li key={room.room_id}>
        <span>Invited by {room.from_name}</span>
        <button disabled={busy} onClick={() => void run(async () => {
          await socialCommand(token, '/rooms/' + encodeURIComponent(room.room_id) + '/join');
          openLobby();
        })}>Join room</button>
      </li>)}</ul>
    </section>}
    <section className="panel"><h2>Blocked players</h2>
      {data.blocks.length ? <ul className="player-list">{data.blocks.map(id => <li key={id}>
        <span>{id}</span><button disabled={busy} onClick={() => mutate('/blocks/' + encodeURIComponent(id), 'DELETE')}>Unblock</button>
      </li>)}</ul> : <p>No blocked players.</p>}
    </section>
    {busy && <p role="status">Working…</p>}
    {notice && <p role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
