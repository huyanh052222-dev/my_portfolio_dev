import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [react()],
  ...(command === 'serve'
    ? {
        server: {
          proxy: {
            '/api/screenshots': {
              target: 'http://127.0.0.1:4174',
              changeOrigin: true,
            },
          },
        },
      }
    : {}),
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (
            id.includes('node_modules/@react-three') ||
            id.includes('node_modules/three-stdlib')
          ) {
            return 'vendor-r3f';
          }
          if (id.includes('node_modules/gsap')) {
            return 'vendor-gsap';
          }
          return undefined;
        },
      },
    },
    chunkSizeWarningLimit: 800,
  },
}));
