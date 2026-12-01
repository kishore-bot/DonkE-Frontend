// A stand-in microphone and peer connection, so screen tests can follow the
// voice chat handshake without a real browser's media stack.

export function fakeVoiceDevices({ denied = false } = {}) {
  const track = { enabled: true, stopped: false, kind: 'audio', stop() { this.stopped = true; } };
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
  const connections: Connection[] = [];

  class Connection {
    connectionState = 'new';
    remote?: { type: string };
    closed = false;
    candidates: unknown[] = [];
    onicecandidate: ((event: { candidate: { toJSON(): object } | null }) => void) | null = null;
    ontrack: unknown = null;
    onconnectionstatechange: (() => void) | null = null;
    constructor(readonly config: { iceTransportPolicy?: string }) { connections.push(this); }
    addTrack() {}
    async createOffer() { return { type: 'offer', sdp: 'offer-sdp' }; }
    async createAnswer() { return { type: 'answer', sdp: 'answer-sdp' }; }
    async setLocalDescription() {
      setTimeout(() => this.onicecandidate?.({ candidate: { toJSON: () => ({ candidate: 'mine' }) } }), 1);
    }
    async setRemoteDescription(description: { type: string }) {
      this.remote = description;
      setTimeout(() => { this.connectionState = 'connected'; this.onconnectionstatechange?.(); }, 1);
    }
    async addIceCandidate(candidate: unknown) { this.candidates.push(candidate); }
    close() { this.closed = true; }
  }

  const before = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: {
    async getUserMedia() {
      if (denied) throw Object.assign(new Error('denied'), { name: 'NotAllowedError' });
      return stream;
    },
  } });
  const realConnection = globalThis.RTCPeerConnection;
  globalThis.RTCPeerConnection = Connection as unknown as typeof RTCPeerConnection;

  return {
    track,
    connections,
    restore() {
      globalThis.RTCPeerConnection = realConnection;
      if (before) Object.defineProperty(navigator, 'mediaDevices', before);
      else delete (navigator as unknown as { mediaDevices?: unknown }).mediaDevices;
    },
  };
}
