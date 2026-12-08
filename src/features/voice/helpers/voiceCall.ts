import { ApiError } from '../../../shared/api/http';
import { requestId } from '../../../shared/helpers/requestId';
import { joinVoice, leaveVoice, pollVoice, reportVoiceLink, sendVoiceSignal, viewVoice } from '../api/voice';
import type { MemberState, SignalKind, VoicePeer, VoiceSignal, VoiceSnapshot } from '../types';

/** How long a connection may stay unconnected before a new one is offered. */
const RETRY_MS = 15_000;
/** Sound energy for the log, in the report's alphabet (no "+"). */
const energy = (value: number) => value.toExponential(1).replace("+", "");
const CONNECTING_POLL_MS = 700;
const STEADY_POLL_MS = 2_000;
const WATCH_POLL_MS = 4_000;

export const silent: VoiceSnapshot = {
  status: 'off', micOn: true, members: [], talking: [], needsTap: false, micPaused: false, message: '',
};

type Session = { id: string; config: RTCConfiguration };
type Link = {
  id: string; peer: VoicePeer; connection: RTCPeerConnection; state: MemberState;
  since: number; described: boolean; audio?: HTMLAudioElement;
};

/** The device has one microphone, so joining a channel leaves any other. */
let activeCall: VoiceCall | undefined;

function microphoneMessage(failure: unknown) {
  const name = failure instanceof Error ? failure.name : '';
  if (name === 'NotAllowedError') return 'Allow the microphone in your browser to talk.';
  if (name === 'NotFoundError') return 'No microphone was found on this device.';
  return 'The microphone could not start. Close other apps that use it and try again.';
}

/**
 * One voice channel. Audio goes directly between browsers (a full mesh, one
 * connection per other person); the server only lists who is there and passes
 * connection messages. A single loop polls it, so connection work never overlaps.
 * Of two players, the one with the smaller session id makes the offer.
 */
export class VoiceCall {
  private snapshot = silent;
  private session: Session | undefined;
  private microphone: MediaStream | undefined;
  private peers: VoicePeer[] = [];
  private readonly links = new Map<string, Link>();
  /** ICE candidates that arrived before their connection was ready, by link id. */
  private readonly early = new Map<string, RTCIceCandidateInit[]>();
  private readonly muted = new Set<string>();
  private cursor: string | null = null;
  private outbox: Promise<unknown> = Promise.resolve();
  /** Changes on every leave, so a join that finishes late is abandoned. */
  private attempt = 0;
  private disposed = false;
  private nudged = false;
  private wake: (() => void) | undefined;
  private readonly channel: string;
  private readonly token: () => string;
  private readonly publish: (snapshot: VoiceSnapshot) => void;

  constructor(channel: string, token: () => string, publish: (snapshot: VoiceSnapshot) => void) {
    this.channel = channel;
    this.token = token;
    this.publish = publish;
    void this.run();
  }

  async join() {
    if (this.snapshot.status !== 'off') return;
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') {
      this.update({ message: 'Voice chat needs a current browser on a secure (https) address.' });
      return;
    }
    activeCall?.leave();
    activeCall = this;
    const attempt = ++this.attempt;
    this.update({ status: 'joining', message: '' });
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (failure) {
      if (attempt === this.attempt) this.leave(microphoneMessage(failure));
      return;
    }
    if (attempt !== this.attempt) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    this.microphone = stream;
    this.watchMicrophone(stream, attempt);
    await this.enter(attempt);
  }

  /** The live microphone, for the level meter. */
  get stream() { return this.microphone; }

  /**
   * Phones pause a microphone when a call or another app takes it, and end it
   * when the system revokes it. Either way the others hear silence, so say so,
   * and replace an ended track with a fresh one on every connection.
   */
  private watchMicrophone(stream: MediaStream, attempt: number) {
    for (const track of stream.getAudioTracks()) {
      track.onmute = () => { if (attempt === this.attempt) this.update({ micPaused: true }); };
      track.onunmute = () => { if (attempt === this.attempt) this.update({ micPaused: false }); };
      track.onended = () => { if (attempt === this.attempt) void this.restartMicrophone(attempt); };
      if (track.muted) this.update({ micPaused: true });
    }
  }

  private async restartMicrophone(attempt: number) {
    let fresh: MediaStream;
    try {
      fresh = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (failure) {
      if (attempt === this.attempt) this.update({ micPaused: true, message: microphoneMessage(failure) });
      return;
    }
    if (attempt !== this.attempt) { fresh.getTracks().forEach(track => track.stop()); return; }
    const track = fresh.getAudioTracks()[0];
    if (!track) return;
    track.enabled = this.snapshot.micOn;
    for (const link of this.links.values()) {
      const sender = link.connection.getSenders().find(item => !item.track || item.track.kind === 'audio');
      await sender?.replaceTrack(track).catch(() => {});
    }
    this.microphone?.getTracks().forEach(old => old.stop());
    this.microphone = fresh;
    this.watchMicrophone(fresh, attempt);
    this.update({ micPaused: track.muted, message: '' });
  }

  leave(message = '') {
    this.attempt += 1;
    const session = this.session;
    this.session = undefined;
    // If this request is lost, the server drops a silent player after a few seconds.
    if (session) void leaveVoice(this.channel, this.token(), session.id).catch(() => {});
    this.dropAll();
    this.muted.clear();
    this.microphone?.getTracks().forEach(track => track.stop());
    this.microphone = undefined;
    if (activeCall === this) activeCall = undefined;
    this.update({ ...silent, message });
    this.nudge();
  }

  dispose() {
    this.disposed = true;
    this.leave();
  }

  setMic(on: boolean) {
    this.microphone?.getAudioTracks().forEach(track => { track.enabled = on; });
    this.update({ micOn: on });
  }

  setMuted(playerId: string, muted: boolean) {
    if (muted) this.muted.add(playerId);
    else this.muted.delete(playerId);
    const audio = this.links.get(playerId)?.audio;
    if (audio) audio.muted = muted;
    this.report();
  }

  /** Starts sound the browser held back until a tap. */
  resume() {
    this.update({ needsTap: false });
    this.links.forEach(link => { if (link.audio) this.start(link.audio); });
  }

  private async enter(attempt: number) {
    try {
      const joined = await joinVoice(this.channel, this.token());
      if (attempt !== this.attempt) {
        void leaveVoice(this.channel, this.token(), joined.session).catch(() => {});
        return;
      }
      const iceServers = joined.ice_servers.map(server => ({
        urls: server.urls,
        ...(server.username ? { username: server.username, credential: server.credential ?? '' } : {}),
      }));
      this.session = { id: joined.session, config: { iceServers, iceTransportPolicy: joined.relay_only ? 'relay' : 'all' } };
      this.cursor = null;
      this.peers = joined.peers;
      this.update({ status: 'on', talking: [], message: '' });
      this.setMic(this.snapshot.micOn);
      this.report();
      this.nudge();
    } catch (failure) {
      if (attempt === this.attempt) this.leave(failure instanceof Error ? failure.message : 'Could not join voice chat.');
    }
  }

  private async run() {
    while (!this.disposed) {
      const session = this.session;
      let signalled = false;
      const begin = Date.now();
      try {
        if (session) signalled = await this.refresh(session);
        else if (this.snapshot.status === 'off') await this.look();
      } catch (failure) {
        this.recover(failure, session);
      }
      if (this.disposed) return;
      // A poll that took a while was held open by the server (a long poll), so
      // it already paced this loop; re-poll at once. The client only paces
      // itself against a server that answers an idle poll immediately.
      const held = Date.now() - begin > 1_000;
      const connecting = this.peers.some(peer => this.links.get(peer.player_id)?.state !== 'connected');
      await this.pause(!this.session ? WATCH_POLL_MS
        : signalled || held ? 0 : connecting ? CONNECTING_POLL_MS : STEADY_POLL_MS);
    }
  }

  private pause(milliseconds: number) {
    return new Promise<void>(resolve => {
      if (this.nudged) {
        this.nudged = false;
        resolve();
        return;
      }
      const timer = setTimeout(done, milliseconds);
      const self = this;
      function done() {
        clearTimeout(timer);
        self.wake = undefined;
        resolve();
      }
      this.wake = done;
    });
  }

  private nudge() {
    if (this.wake) this.wake();
    else this.nudged = true;
  }

  /** While not joined: shows who is already talking. */
  private async look() {
    const { peers } = await viewVoice(this.channel, this.token());
    if (this.snapshot.status === 'off') this.update({ talking: peers.map(peer => peer.name) });
  }

  /** Returns whether any connection messages arrived, so the loop re-polls at once. */
  private async refresh(session: Session): Promise<boolean> {
    const update = await pollVoice(this.channel, this.token(), session.id, this.cursor);
    if (this.session !== session) return false;
    this.cursor = update.next_after ?? this.cursor;
    this.peers = update.peers;
    await this.reconcile(session);
    for (const signal of update.signals) {
      if (this.session !== session) return false;
      try {
        await this.receive(session, signal);
      } catch {
        const link = this.links.get(signal.from_id);
        if (link) link.state = 'failed';
      }
    }
    if (this.session !== session) return false;
    this.update({ message: '' });
    this.report();
    return update.signals.length > 0;
  }

  private recover(failure: unknown, session: Session | undefined) {
    if (!session || this.session !== session) return;
    if (failure instanceof ApiError && failure.code === 'voice_expired') {
      // The phone slept or the network paused: join again with the same microphone.
      this.session = undefined;
      this.dropAll();
      this.update({ status: 'joining', members: [] });
      void this.enter(this.attempt);
    } else if (failure instanceof ApiError && [403, 404, 409].includes(failure.status)) {
      this.leave(failure.message);
    } else {
      this.update({ message: 'Reconnecting voice chat…' });
    }
  }

  private async reconcile(session: Session) {
    const present = new Map(this.peers.map(peer => [peer.player_id, peer.session]));
    for (const [playerId, link] of this.links) {
      if (present.get(playerId) !== link.peer.session) this.drop(playerId);
    }
    for (const peer of this.peers) {
      if (session.id >= peer.session) continue;
      const link = this.links.get(peer.player_id);
      if (link && link.state !== 'failed' && (link.state === 'connected' || Date.now() - link.since < RETRY_MS)) continue;
      const next = this.open(session, peer, requestId());
      const offer = await next.connection.createOffer();
      if (this.links.get(peer.player_id) !== next) return;
      await next.connection.setLocalDescription(offer);
      this.send(session, next, 'offer', offer);
    }
  }

  private async receive(session: Session, signal: VoiceSignal) {
    const peer = this.peers.find(item => item.player_id === signal.from_id);
    if (!peer || peer.session !== signal.from_session) return;
    const value = JSON.parse(signal.data);
    const current = this.links.get(signal.from_id);
    if (signal.kind === 'offer') {
      const link = this.open(session, peer, signal.link);
      await this.describe(link, value);
      const answer = await link.connection.createAnswer();
      if (this.links.get(signal.from_id) !== link) return;
      await link.connection.setLocalDescription(answer);
      this.send(session, link, 'answer', answer);
    } else if (signal.kind === 'answer') {
      if (current?.id === signal.link && !current.described) await this.describe(current, value);
    } else if (current?.id === signal.link && current.described) {
      await current.connection.addIceCandidate(value);
    } else {
      this.early.set(signal.link, [...this.early.get(signal.link) ?? [], value]);
    }
  }

  private async describe(link: Link, description: RTCSessionDescriptionInit) {
    await link.connection.setRemoteDescription(description);
    link.described = true;
    const waiting = this.early.get(link.id) ?? [];
    this.early.delete(link.id);
    for (const candidate of waiting) await link.connection.addIceCandidate(candidate);
  }

  private open(session: Session, peer: VoicePeer, id: string) {
    this.drop(peer.player_id);
    const connection = new RTCPeerConnection(session.config);
    const link: Link = { id, peer, connection, state: 'connecting', since: Date.now(), described: false };
    this.links.set(peer.player_id, link);
    const microphone = this.microphone!;
    microphone.getTracks().forEach(track => connection.addTrack(track, microphone));
    connection.onicecandidate = event => {
      if (event.candidate) this.send(session, link, 'candidate', event.candidate.toJSON());
    };
    connection.ontrack = event => {
      const audio = link.audio ?? document.body.appendChild(document.createElement('audio'));
      link.audio = audio;
      audio.dataset.voice = peer.player_id;
      audio.autoplay = true;
      audio.muted = this.muted.has(peer.player_id);
      audio.srcObject = event.streams[0] ?? new MediaStream([event.track]);
      this.start(audio);
    };
    connection.onconnectionstatechange = () => {
      if (this.links.get(peer.player_id) !== link) return;
      const state: MemberState = connection.connectionState === 'connected' ? 'connected'
        : connection.connectionState === 'failed' ? 'failed' : 'connecting';
      if (link.state === 'connected' && state !== 'connected') link.since = Date.now();
      const changed = link.state !== state;
      link.state = state;
      this.report();
      if (changed && state !== 'connecting') void this.diagnose(session, link, state);
    };
    return link;
  }

  /** Sends the server log the connection facts (candidate types only, never addresses). */
  private async diagnose(session: Session, link: Link, state: Exclude<MemberState, 'connecting'>) {
    const connection = link.connection;
    let local = 'none', remote = 'none';
    try {
      const stats = await connection.getStats();
      stats.forEach(report => {
        if (report.type !== 'candidate-pair' || !(report.nominated || report.selected)) return;
        local = stats.get(report.localCandidateId)?.candidateType ?? local;
        remote = stats.get(report.remoteCandidateId)?.candidateType ?? remote;
      });
    } catch { /* closed meanwhile */ }
    const servers = session.config.iceServers?.length ?? 0;
    const detail = `ice=${connection.iceConnectionState} gather=${connection.iceGatheringState} local=${local} remote=${remote} servers=${servers} policy=${session.config.iceTransportPolicy ?? 'all'}`;
    void reportVoiceLink(this.channel, this.token(), { session: session.id, to_id: link.peer.player_id, state, detail });
    if (state !== 'connected') return;
    // Packets flowing is not sound flowing: a paused or muted microphone sends
    // silence. Measure the sound energy sent and received over ten seconds.
    const live = () => this.links.get(link.peer.player_id) === link && link.state === 'connected';
    const sample = async () => {
      let sent = 0, received = 0, bytes = 0;
      (await connection.getStats()).forEach(report => {
        if (report.type === 'media-source' && report.kind === 'audio') sent += report.totalAudioEnergy ?? 0;
        if (report.type === 'inbound-rtp' && report.kind === 'audio') {
          received += report.totalAudioEnergy ?? 0;
          bytes += report.bytesReceived ?? 0;
        }
      });
      return { sent, received, bytes };
    };
    setTimeout(async () => {
      if (!live()) return;
      try {
        const first = await sample();
        await new Promise(resolve => setTimeout(resolve, 10_000));
        if (!live()) return;
        const last = await sample();
        const sentEnergy = last.sent - first.sent, heardEnergy = last.received - first.received;
        const track = this.microphone?.getAudioTracks()[0];
        const mic = !track ? 'none' : track.readyState === 'ended' ? 'ended' : track.muted ? 'paused' : 'live';
        const paused = link.audio ? link.audio.paused : true;
        const quiet = sentEnergy < 1e-7 || heardEnergy < 1e-7 || last.bytes === 0 || paused;
        void reportVoiceLink(this.channel, this.token(), {
          session: session.id, to_id: link.peer.player_id, state: quiet ? 'no_audio' : 'connected',
          detail: `sent=${energy(sentEnergy)} heard=${energy(heardEnergy)} bytes=${last.bytes} mic=${mic} enabled=${track?.enabled ?? false} playing=${!paused}`,
        });
        if (paused && link.audio) this.start(link.audio);
      } catch { /* closed meanwhile */ }
    }, 4000);
  }

  private start(audio: HTMLAudioElement) {
    void audio.play()?.catch(() => this.update({ needsTap: true }));
  }

  /** Messages are sent one after another, so an offer arrives before its candidates. */
  private send(session: Session, link: Link, kind: SignalKind, value: object) {
    this.outbox = this.outbox.then(async () => {
      if (this.session !== session || this.links.get(link.peer.player_id) !== link) return;
      await sendVoiceSignal(this.channel, this.token(), {
        session: session.id, to_id: link.peer.player_id, to_session: link.peer.session,
        link: link.id, kind, data: JSON.stringify(value),
      });
    }).catch(() => {}); // The retry above replaces a connection whose messages were lost.
  }

  private drop(playerId: string) {
    const link = this.links.get(playerId);
    if (!link) return;
    this.links.delete(playerId);
    this.early.delete(link.id);
    link.connection.close();
    if (link.audio) {
      link.audio.srcObject = null;
      link.audio.remove();
    }
  }

  private dropAll() {
    [...this.links.keys()].forEach(playerId => this.drop(playerId));
    this.early.clear();
    this.peers = [];
  }

  private report() {
    if (this.snapshot.status !== 'on') return;
    this.update({ members: this.peers.map(peer => ({
      id: peer.player_id, name: peer.name, muted: this.muted.has(peer.player_id),
      state: this.links.get(peer.player_id)?.state ?? 'connecting',
    })) });
  }

  private update(change: Partial<VoiceSnapshot>) {
    this.snapshot = { ...this.snapshot, ...change };
    if (!this.disposed) this.publish(this.snapshot);
  }
}
