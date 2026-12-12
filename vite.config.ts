import react from '@vitejs/plugin-react';
import { precache } from './build/precache';
import { deferEntryStyles } from './build/styles';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // DONKE_ values configure the build and dev server; they never reach the bundle.
  const env = loadEnv(mode, '.', 'DONKE_');
  return {
    // The path the site is served from, such as /donke/ for a subfolder.
    base: env.DONKE_BASE_PATH || '/',
    plugins: [react(), deferEntryStyles(), precache()],
    build: { target: ['chrome107', 'edge107', 'firefox104', 'safari16'] },
    resolve: { dedupe: ['react', 'react-dom', 'three', '@react-three/fiber'] },
    server: {
      // Fixed port: Google sign-in origins and the backend's media CORS name it.
      port: 5173,
      strictPort: true,
      proxy: { '/api': { target: env.DONKE_API_PROXY || 'http://127.0.0.1:8000', ws: true } },
    },
  };
});
