import { useEffect, useRef, useState } from 'react';
import { CloverHeading } from '../../../shared/ui/CloverHeading';

type Identity = {
  initialize(config: { client_id: string; callback: (answer: { credential: string }) => void }): void;
  renderButton(element: HTMLElement, options: { theme: string; size: string }): void;
};
type GoogleWindow = Window & { google?: { accounts: { id: Identity } } };

export function GoogleSignIn({ onCredential, onPractice }: { onCredential: (token: string) => void; onPractice: () => void }) {
  const node = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  useEffect(() => { callback.current = onCredential; }, [onCredential]);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (!clientId) return;
    const browser = window as GoogleWindow;
    const render = () => {
      const identity = browser.google?.accounts.id;
      if (!node.current || !identity) { setState('failed'); return; }
      try {
        identity.initialize({ client_id: clientId, callback: response => callback.current(response.credential) });
        identity.renderButton(node.current, { theme: 'outline', size: 'large' });
        setState('ready');
      } catch { setState('failed'); }
    };
    if (browser.google) { render(); return; }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    const timeout = window.setTimeout(() => setState('failed'), 10000);
    script.onload = () => { window.clearTimeout(timeout); render(); };
    script.onerror = () => { window.clearTimeout(timeout); setState('failed'); };
    document.head.append(script);
    return () => {
      window.clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
      script.remove();
    };
  }, [clientId, attempt]);
  return <section className="online-auth">
    <CloverHeading title="Play online" icon="spade" character="yuno" />
    <p>{clientId ? 'Sign in to join a room or find a match.' : 'Online sign-in needs a Google client ID for this site.'}</p>
    <div className="google-sign-in" ref={node} />
    {clientId && state === 'loading' && <p role="status">Loading Google sign-in…</p>}
    {clientId && state === 'failed' && <>
      <p role="alert">Google sign-in could not load.</p>
      <button type="button" className="clover-button clover-primary" onClick={() => {
        setState('loading');
        setAttempt(value => value + 1);
      }}>Retry sign-in</button>
    </>}
    <button type="button" className="clover-button" onClick={onPractice}>Practice as guest</button>
    <ul className="online-perks" aria-label="Online play">
      <li><strong>Quick match</strong><span>Join the queue for a table. Bots fill empty seats.</span></li>
      <li><strong>Private rooms</strong><span>Invite your friends to a table of your own.</span></li>
      <li><strong>Table talk</strong><span>Chat, emotes and voice while you play.</span></li>
    </ul>
  </section>;
}
