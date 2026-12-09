import { useState } from 'react';
import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { friendChatPath } from '../../online/api/chat';
import { ChatPanel } from '../../online/components/ChatPanel';
import { FriendVoice } from '../../voice/components/FriendVoice';
import { headToHead } from '../api/social';
import type { SocialState } from '../hooks/useSocial';
import type { Friend } from '../types';
import { ReportForm } from './ReportForm';

export function FriendRow({ token, playerId, friend, leader, social }: {
  token: string; playerId: string; friend: Friend; leader: boolean; social: SocialState;
}) {
  const [chatting, setChatting] = useState(false);
  const { player, status, online } = friend;
  const { records, setRecords, run, busy, mutate } = social;
  const key = encodeURIComponent(player.id);
  const record = records.get(player.id);
  return <li className="player-stack" data-online={status === 'friends' && online}>
    <div className="friend-identity"><CloverAvatar name={player.display_name} />
      <span><strong>{player.display_name}</strong><small>{status === 'friends' ? (online ? 'Online' : 'Offline') : status === 'incoming' ? 'Incoming request' : 'Request sent'}</small></span>
    </div>
    <div className="player-actions">
      {status === 'incoming' && <button disabled={busy} onClick={() => mutate('/friends/' + key, 'PUT')}>Accept</button>}
      {status === 'friends' && <>
        <button className="primary" aria-expanded={chatting} onClick={() => setChatting(open => !open)}>{chatting ? 'Close chat' : 'Chat'}</button>
        <button disabled={busy} onClick={() => void run(async () => {
          const result = await headToHead(token, player.id);
          setRecords(previous => new Map(previous).set(player.id, result));
        })}>Head-to-head</button>
        {leader && <button disabled={busy} onClick={() => mutate('/parties/invite/' + key, 'POST', 'Party invite sent')}>Invite to party</button>}
      </>}
      <button className={status === 'friends' ? 'clover-danger' : 'clover-quiet'} disabled={busy} onClick={() => mutate('/friends/' + key, 'DELETE')}>{status === 'friends' ? 'Remove' : 'Dismiss'}</button>
      <button className="clover-danger" disabled={busy} onClick={() => {
        if (window.confirm('Block ' + player.display_name + '? This removes the friendship and pending invites.')) mutate('/blocks/' + key);
      }}>Block</button>
    </div>
    {chatting && status === 'friends' && <>
      <FriendVoice friendId={player.id} token={token} />
      <ChatPanel path={friendChatPath(player.id)} title={'Chat with ' + player.display_name} token={token} playerId={playerId} />
    </>}
    <ReportForm token={token} playerId={player.id} social={social} />
    {record && <p>{record.games} games · {record.ahead} ahead · {record.behind} behind · {record.tied} tied</p>}
  </li>;
}
