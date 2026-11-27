import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  define: { global: "globalThis" },
  resolve: { dedupe: ["react", "react-dom", "three", "@react-three/fiber"] },
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', ws: true } } },
});
