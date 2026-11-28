import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // DONKE_ values configure the dev server only; they never reach the bundle.
  const env = loadEnv(mode, '.', 'DONKE_');
  return {
    plugins: [react()],
    define: { global: "globalThis" },
    resolve: { dedupe: ["react", "react-dom", "three", "@react-three/fiber"] },
    server: {
      // Fixed port: Google sign-in origins and the backend's media CORS name it.
      port: 5173,
      strictPort: true,
      proxy: { '/api': { target: env.DONKE_API_PROXY || 'http://127.0.0.1:8000', ws: true } },
    },
  };
});
