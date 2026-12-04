import { createRoot } from 'react-dom/client';
import App from './app/App';
import { AppBoundary } from './app/components/AppBoundary';

createRoot(document.getElementById('root')!).render(
  <AppBoundary>
    <App />
  </AppBoundary>,
);
