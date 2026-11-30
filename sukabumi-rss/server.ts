import express from 'express';
import path from 'path';
import feedHandler from './api/feed'; // Import your existing handler

const app = express();
const port = Number(process.env.PORT) || 3000;

// 1. Serve the static Vite build
const distPath = path.join(process.cwd(), 'dist');
app.use(express.static(distPath));

// 2. Wire up your API route
// Express passes (req, res) which matches your handler's signature
app.get('/api/feed', (req, res) => {
  // Adapt the native Node response to Express' response
  // if your handler uses res.setHeader and res.end
  feedHandler(req, res as any); 
});

// 3. SPA Fallback: Serve index.html for any other route
// 3. SPA Fallback (Express 5 compatible)
app.get(/(.*)/, (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});
app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on port ${port}`);
});