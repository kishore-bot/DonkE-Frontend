import type { ReactNode } from 'react';
import type { Voice } from '../hooks/useVoiceCall';
import type { VoiceMember } from '../types';
import { MicMeter } from './MicMeter';
import './voice.css';

const states = { connecting: 'Connecting…', connected: 'Connected', failed: 'No connection, retrying' };

/** Join, mute and leave controls with the people in the channel. */
export function VoiceChat({ voice, hint, actions }: {
  voice: Voice; hint: string; actions?: (member: VoiceMember) => ReactNode;
}) {
  const { status, micOn, members, talking, needsTap, micPaused, message } = voice;
  return <section className="voice-chat" aria-label="Voice chat">
    {status === 'off' && <>
      <p>{talking.length ? talking.join(', ') + (talking.length === 1 ? ' is' : ' are') + ' in voice chat.' : hint}</p>
      <button className="voice-primary" onClick={voice.join}>Join voice</button>
    </>}
    {status === 'joining' && <>
      <p role="status">Joining… Allow the microphone if your browser asks.</p>
      <button onClick={voice.leave}>Cancel</button>
    </>}
    {status === 'on' && <>
      <p role="status" className="voice-mic-line">{micOn ? 'Your microphone is on.' : 'Your microphone is muted.'}{micOn && <MicMeter stream={voice.microphone()} />}</p>
      {micOn && <p className="voice-hint">Speak: the bar should move. If it stays still, the others cannot hear you.</p>}
      {micPaused && <p role="alert">Your device paused the microphone. Close any call or app using it, then come back.</p>}
      <div className="voice-controls">
        <button className="voice-primary" aria-pressed={!micOn} onClick={() => voice.setMic(!micOn)}>{micOn ? 'Mute my mic' : 'Unmute my mic'}</button>
        <button onClick={voice.leave}>Leave voice</button>
      </div>
      {needsTap && <button className="voice-primary" onClick={voice.resume}>Tap to hear others</button>}
      {members.length ? <ul className="voice-members">{members.map(member => <li key={member.id} data-state={member.state}>
        <span><strong>{member.name}</strong><small>{member.muted ? 'Muted by you' : states[member.state]}</small></span>
        <button aria-pressed={member.muted} aria-label={(member.muted ? 'Unmute ' : 'Mute ') + member.name}
          onClick={() => voice.setMuted(member.id, !member.muted)}>{member.muted ? 'Unmute' : 'Mute'}</button>
        {actions?.(member)}
      </li>)}</ul> : <p>Waiting for others to join voice.</p>}
    </>}
    {message && <p role="alert">{message}</p>}
  </section>;
}
