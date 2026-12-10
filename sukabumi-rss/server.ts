import express, { type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib';
import feedHandler from './api/feed';

const app = express();
app.disable('x-powered-by');

const port = Number(process.env.PORT) || 3000;
const distPath = path.join(process.cwd(), 'dist');

function resolveMediaOrigin(): string {
  const candidate = process.env.GHOST_URL || process.env.FEED_URL || 'http://localhost:2368';
  try {
    return new URL(candidate).origin;
  } catch {
    return '';
  }
}

const mediaOrigin = resolveMediaOrigin();
const APP_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  `img-src 'self' data: https:${mediaOrigin ? ` ${mediaOrigin}` : ''}`,
  `media-src 'self' https:${mediaOrigin ? ` ${mediaOrigin}` : ''}`,
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
].join('; ');

// Global security headers to deny script/code injection, MIME sniffing, and clickjacking
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', APP_CSP);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  );
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');

  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
});

interface PrecompressedAsset {
  raw: Buffer;
  gzip: Buffer;
  brotli: Buffer;
  contentType: string;
  etag: string;
  cacheControl: string;
}

const COMPRESSIBLE_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const assetCache = new Map<string, PrecompressedAsset>();

function buildAssetEntry(
  filePath: string,
  contentType: string,
  cacheControl: string
): PrecompressedAsset {
  const raw = readFileSync(filePath);
  const hash = createHash('sha256').update(raw).digest('base64url').slice(0, 20);
  const gzip = gzipSync(raw, { level: 6 });
  const brotli = brotliCompressSync(raw, {
    params: {
      [zlibConstants.BROTLI_PARAM_QUALITY]: 5,
    },
  });

  return {
    raw,
    gzip,
    brotli,
    contentType,
    etag: `W/"${hash}"`,
    cacheControl,
  };
}

function preloadDistAssets(dir: string, urlPrefix = ''): void {
  if (!existsSync(dir)) return;

  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      preloadDistAssets(fullPath, `${urlPrefix}/${entry}`);
      continue;
    }

    const ext = path.extname(entry).toLowerCase();
    const contentType = COMPRESSIBLE_TYPES[ext];
    if (!contentType) continue;

    const urlPath = `${urlPrefix}/${entry}`;
    const cacheControl = urlPath.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : urlPath === '/index.html'
        ? 'no-cache'
        : 'public, max-age=86400';

    assetCache.set(urlPath, buildAssetEntry(fullPath, contentType, cacheControl));
  }
}

function sendPrecompressed(
  req: Request,
  res: Response,
  asset: PrecompressedAsset
): void {
  res.setHeader('Cache-Control', asset.cacheControl);
  res.setHeader('ETag', asset.etag);
  res.setHeader('Vary', 'Accept-Encoding');

  const ifNoneMatch = req.headers['if-none-match'];
  if (
    typeof ifNoneMatch === 'string' &&
    ifNoneMatch
      .split(',')
      .some((tag) => tag.trim() === asset.etag || tag.trim() === '*')
  ) {
    res.status(304).end();
    return;
  }

  res.setHeader('Content-Type', asset.contentType);

  const acceptEncoding = String(req.headers['accept-encoding'] ?? '');
  let payload = asset.raw;

  if (acceptEncoding.includes('br') && asset.brotli.length < asset.raw.length) {
    res.setHeader('Content-Encoding', 'br');
    payload = asset.brotli;
  } else if (acceptEncoding.includes('gzip') && asset.gzip.length < asset.raw.length) {
    res.setHeader('Content-Encoding', 'gzip');
    payload = asset.gzip;
  }

  res.setHeader('Content-Length', String(payload.length));
  res.status(200).end(req.method === 'HEAD' ? undefined : payload);
}

preloadDistAssets(distPath);

// 1. Serve pre-compressed text assets (JS, CSS, SVG, HTML) directly from memory
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next();
    return;
  }

  const key = req.path === '/' ? '/index.html' : req.path;
  const cached = assetCache.get(key);
  if (cached) {
    sendPrecompressed(req, res, cached);
    return;
  }

  next();
});

// 2. Serve remaining binary static files (images, fonts) with strong cache headers
app.use(
  '/assets',
  express.static(path.join(distPath, 'assets'), {
    maxAge: '1y',
    immutable: true,
    etag: true,
  })
);

app.use(
  express.static(distPath, {
    maxAge: '1d',
    etag: true,
    index: false,
  })
);

// 3. Wire up cached /api/feed endpoint
app.get('/api/feed', (req, res, next) => {
  feedHandler(req, res).catch(next);
});

// 4. SPA Fallback (Express 5 compatible) using pre-compressed index.html
app.get(/(.*)/, (req, res) => {
  const indexAsset = assetCache.get('/index.html');
  if (indexAsset) {
    sendPrecompressed(req, res, indexAsset);
    return;
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(
    `Server listening on port ${port} (${assetCache.size} pre-compressed static assets cached)`
  );
});
