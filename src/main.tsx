import { createRoot } from 'react-dom/client';
import App from './app/App';
import { AppBoundary } from './app/components/AppBoundary';
import { startApp } from './shared/pwa/app';

startApp();

// After a deploy, a tab opened earlier may ask for code chunks that no longer
// exist. Reload once to pick up the new build instead of showing an error.
const reloadKey = 'donke.reloaded-for-update';
window.addEventListener('vite:preloadError', event => {
  try {
    if (sessionStorage.getItem(reloadKey)) return;
    sessionStorage.setItem(reloadKey, '1');
  } catch { return; }
  event.preventDefault();
  location.reload();
});
// A page that stayed up for a while loaded fine: allow the next update's reload.
window.setTimeout(() => { try { sessionStorage.removeItem(reloadKey); } catch { /* storage off */ } }, 15_000);

createRoot(document.getElementById('root')!).render(
  <AppBoundary>
    <App />
  </AppBoundary>,
);
