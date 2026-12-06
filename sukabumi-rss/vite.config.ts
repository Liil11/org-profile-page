import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const feedUrl = new URL(process.env.FEED_URL || 'http://localhost:2368/rss/');

export default defineConfig({
  plugins: [react()],
  server: {
    //allowedHosts: ['your-app-name.fly.dev', 'localhost', '127.0.0.1'],
    proxy: {
      '/api/feed': {
        target: feedUrl.origin,
        changeOrigin: true,
        rewrite: () => `${feedUrl.pathname}${feedUrl.search}`,
      },
    },
  },
});
