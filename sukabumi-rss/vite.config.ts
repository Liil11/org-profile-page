import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import feedHandler from './api/feed.ts';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of ['GHOST_URL', 'GHOST_CONTENT_API_KEY', 'FEED_URL'] as const) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key];
    }
  }

  return {
    plugins: [
      react(),
      {
        name: 'api-feed-middleware',
        configureServer(server) {
          server.middlewares.use('/api/feed', (req, res, next) => {
            feedHandler(req, res).catch(next);
          });
        },
      },
    ],
    server: {
      //allowedHosts: ['your-app-name.fly.dev', 'localhost', '127.0.0.1'],
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
    },
  };
});
