import { useEffect, useRef, useState } from 'react';

type Identity = {
  initialize(config: { client_id: string; callback: (answer: { credential: string }) => void }): void;
  renderButton(element: HTMLElement, options: { theme: string; size: string }): void;
};
type GoogleWindow = Window & { google?: { accounts: { id: Identity } } };

export function GoogleSignIn({ onCredential }: { onCredential: (token: string) => void }) {
  const node = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  useEffect(() => { callback.current = onCredential; }, [onCredential]);
  const [error, setError] = useState('');
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (!clientId) return;
    const browser = window as GoogleWindow;
    const render = () => {
      if (!node.current || !browser.google) return;
      browser.google.accounts.id.initialize({ client_id: clientId, callback: response => callback.current(response.credential) });
      browser.google.accounts.id.renderButton(node.current, { theme: 'filled_black', size: 'large' });
    };
    if (browser.google) { render(); return; }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = render;
    script.onerror = () => setError('Google sign-in could not load.');
    document.head.append(script);
    return () => { script.onload = null; script.onerror = null; script.remove(); };
  }, [clientId]);
  return <section className="panel">
    <h1>Play online</h1>
    <p>{clientId ? 'Sign in to join a room or find a match.' : 'Online sign-in needs a Google client ID for this site.'}</p>
    <div ref={node} />
    {error && <p role="alert">{error}</p>}
  </section>;
}
