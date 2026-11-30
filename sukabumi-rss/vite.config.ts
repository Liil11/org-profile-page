import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    //allowedHosts: ['your-app-name.fly.dev', 'localhost', '127.0.0.1'],
    proxy: {
      '/api/feed': {
        target: 'https://sukabumitimes.com',
        changeOrigin: true,
        rewrite: () => '/tag/bkpsdm/feed/',
      },
    },
  },
});