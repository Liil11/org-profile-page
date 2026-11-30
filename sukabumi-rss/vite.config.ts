import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/feed': {
        target: 'https://sukabumitimes.com',
        changeOrigin: true,
        rewrite: () => '/tag/bkpsdm/feed/',
      },
    },
  },
});