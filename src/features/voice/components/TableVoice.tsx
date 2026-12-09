import { useEffect, useRef, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { socialCommand } from '../../friends/api/social';
import { matchVoiceChannel } from '../api/voice';
import { useVoiceCall } from '../hooks/useVoiceCall';
import { MicMeter } from './MicMeter';
import { VoiceChat } from './VoiceChat';

/**
 * The match table's voice controls. The call lives here, so it continues while
 * the dialog is closed and ends when the player leaves the table.
 */
export function TableVoice({ gameId, token }: { gameId: string; token: string }) {
  const voice = useVoiceCall(matchVoiceChannel(gameId), token);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const { run, busy, error } = useApiAction();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (open && !node?.open) node?.showModal();
    if (!open && node?.open) node.close();
  }, [open]);
  const label = voice.status === 'on' ? 'Voice on' : voice.talking.length ? 'Voice · ' + voice.talking.length : 'Voice';

  return <>
    <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" onPress={() => { setNotice(''); setOpen(true); }}>
      <CloverIcon name="chat" />{label}
    </ExpressivePressable>
    {voice.status === 'on' && <ExpressivePressable className="arena-control voice-quick" feedback="tap"
      onPress={() => voice.setMic(!voice.micOn)}>{voice.micOn && <MicMeter stream={voice.microphone()} compact />}{voice.micPaused ? 'Mic paused' : voice.micOn ? 'Mic off' : 'Mic on'}</ExpressivePressable>}
    {/* The browser held the other players' sound back: the prompt must be visible with the dialog closed. */}
    {voice.status === 'on' && voice.needsTap && <ExpressivePressable className="arena-control voice-quick" feedback="tap"
      onPress={voice.resume}>Tap to hear</ExpressivePressable>}
    <dialog ref={dialog} className="arena-dialog" aria-label="Table voice chat"
      onCancel={event => { event.preventDefault(); setOpen(false); }}>
      {open && <div className="arena-modal">
        <header className="arena-modal-heading"><h2>Voice chat</h2>
          <ExpressivePressable className="arena-control" feedback="tap" onPress={() => setOpen(false)}>Close</ExpressivePressable>
        </header>
        <VoiceChat voice={voice} hint="Talk with the other players at this table." actions={member => <>
          <button className="clover-danger" disabled={busy} onClick={() => {
            if (window.confirm('Block ' + member.name + '? You will no longer hear or read each other.')) void run(async () => {
              await socialCommand(token, '/blocks/' + encodeURIComponent(member.id), 'POST');
              setNotice('Blocked ' + member.name + '.');
            });
          }}>Block</button>
          <button disabled={busy} onClick={() => {
            if (window.confirm('Report ' + member.name + ' for abuse in voice chat?')) void run(async () => {
              await socialCommand(token, '/reports', 'POST', {
                player_id: member.id, reason: 'abuse', game_id: gameId, note: 'Voice chat',
              });
              setNotice('Report sent.');
            });
          }}>Report</button>
        </>} />
        {error ? <p role="alert">{error}</p> : notice && <p role="status">{notice}</p>}
      </div>}
    </dialog>
  </>;
}
