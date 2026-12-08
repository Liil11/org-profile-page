<<<<<<< HEAD
# opensource (well ai-gen something is definitely opensource)
change folder identity when you want to clone or prompt your ai agent to do so

definitely opensource but i'm careless in somepart so mostly you have to edit the feeds address and website identity that most definitely is hardcoded, maybe someday i'll release the most unopionated template, just bear with me for now

heh.. not like anyone will use it anyway

# BKPSDM Kota Sukabumi - Organization Profile

A modern, responsive organization profile web application for **BKPSDM Kota Sukabumi**. This project features a custom design with a blue gradient theme and dynamically fetches the latest news and articles from the Sukabumi Times RSS feed.

## 🚀 Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router
- **Backend/Proxy:** Node.js, Express (for VPS/Fly.io), Serverless Functions (for Vercel)
- **Security:** DOMPurify (XSS protection), Strict Content Security Policy (CSP)
- **Styling:** Custom CSS (No external UI library)

## ✨ Features

- **Dynamic RSS Feed:** Automatically parses and displays articles from `sukabumitimes.com` specifically filtered for BKPSDM.
- **XSS Protection:** All external HTML content is sanitized using `DOMPurify` before rendering.
- **CORS-Free API:** A dedicated API endpoint (`/api/feed`) acts as a proxy to bypass browser CORS restrictions.
- **Responsive Design:** Includes an image-masked hero section, a 2-column article grid, and a mobile-friendly navigation layout.
- **Profile Page:** Static organizational structure, vision, mission, and contact information.

## 📁 Project Structure

```text
sukabumi-rss/
├── api/                 # Serverless API endpoint (for Vercel)
│   └── feed.ts          # Fetches and returns the raw XML feed
├── src/                 # React Frontend
│   ├── components/      # Reusable UI components (Layout, FeedList, etc.)
│   ├── data/            # Static profile data (Vision, Mission, Contacts)
│   ├── hooks/           # Custom hooks (useFeed, useArticle)
│   ├── lib/             # Utility functions (parseRss, formatDate)
│   ├── pages/           # Page components (Home, About, Article)
│   ├── types/           # TypeScript interfaces
│   └── App.tsx          # React Router configuration
├── server.ts            # Express server (for VPS / Fly.io deployment)
├── Dockerfile           # Docker configuration for Fly.io
├── fly.toml             # Fly.io deployment configuration
├── vercel.json          # Vercel deployment & CSP headers
├── vite.config.ts       # Vite configuration (includes dev proxy)
└── tsconfig.*.json      # TypeScript configurations
```

## 🛠️ Local Development

### Prerequisites
- Node.js (v20 or higher)
- npm

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/sukabumi-rss.git
   cd sukabumi-rss
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   > **Note:** Vite is configured with a proxy in `vite.config.ts`. When you fetch `/api/feed` locally, Vite will automatically forward the request to `https://sukabumitimes.com/tag/bkpsdm/feed/` to bypass local CORS issues.

4. Open `http://localhost:5173` in your browser.

## 🔒 Security Measures

- **Sanitization:** Because the app consumes external RSS feeds, `DOMPurify` is strictly used in `ArticleDetail.tsx` to prevent Cross-Site Scripting (XSS) from malicious `<script>` tags in the feed.
- **Content Security Policy (CSP):** A strict CSP is configured in `vercel.json` to block unauthorized scripts and unauthorized connections.
- *Note: Since this is a public profile page, no authentication or user data (cookies) are stored, eliminating the risk of session hijacking.*

## ☁️ Deployment

This project is configured to be deployed in three different ways:

### Option 1: Vercel (Recommended & Easiest)
Vercel automatically detects Vite and the `api/` folder as Serverless Functions.
1. Push your code to GitHub.
2. Import the repository into Vercel.
3. Vercel will automatically use `npm run build` and deploy the `api/feed.ts` as a serverless function.
4. The security headers from `vercel.json` will be applied automatically.

### Option 2: Fly.io (Docker)
Fly.io runs the app inside a lightweight container using the provided `Dockerfile` and `server.ts`.
1. Install the Fly CLI: `brew install flyctl` (or equivalent).
2. Log in: `flyctl auth login`.
3. Launch the app: `flyctl launch` (say "No" to Postgres/Redis).
4. Deploy: `flyctl deploy`.

### Option 3: Standard VPS (Ubuntu/DigitalOcean)
If you are deploying to a standard VPS, you will use the Express server (`server.ts`) to serve both the static frontend and the API.
1. SSH into your VPS and install Node.js, Git, and Nginx.
2. Clone the repo and run `npm ci` followed by `npm run build`.
3. Install PM2 globally: `npm install -g pm2 tsx`.
4. Start the server: `pm2 start npm --name "bkpsdm-app" -- start`.
5. Configure Nginx as a reverse proxy to forward traffic from port `80` to `localhost:3000`.
6. Secure it with Certbot (Let's Encrypt) for free SSL.

> **Express 5 Note:** The `server.ts` is configured to work with Express 5. The SPA fallback route uses a Regular Expression (`/(.*)/`) instead of the legacy `*` wildcard, preventing startup crashes.

## 📝 Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server with HMR. |
| `npm run build` | Compiles TypeScript and builds the React app for production. |
| `npm run preview` | Previews the production build locally. |
| `npm start` | Starts the Express server (requires `tsx`). |
| `npm run typecheck` | Runs TypeScript compiler to check for errors without emitting files. |

## 📄 License
This project is created for the internal/public use of BKPSDM Kota Sukabumi.
=======
# BKPSDM Kota Sukabumi — Organization Profile Portal

A modern, responsive organization profile and news portal for **BKPSDM Kota Sukabumi** (Badan Kepegawaian dan Pengembangan Sumber Daya Manusia). The repository contains two main components:

- **`sukabumi-rss/`** — React + TypeScript web application with an integrated `/api/feed` backend that fetches published posts from **Ghost** via the **Ghost Content API** (with automatic RSS fallback).
- **`content-updater/`** — Zero-dependency Node.js CLI for syncing external RSS feeds (such as Sukabumi Times) or local JSON/XML files into Ghost via the **Ghost Admin API**.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, React Router 7
- **Backend / Proxy:** Node.js, Express 5 (`server.ts` for Fly.io / VPS), Node HTTP handler (`api/feed.ts` for serverless & Vite dev middleware)
- **CMS Integration:** Ghost Content API (`limit=all`, with `/rss/` fallback) & Ghost Admin API (`content-updater`)
- **Security:** `DOMPurify` (HTML sanitization), per-request nonce Content Security Policy (CSP), server-side API key handling
- **Styling:** Custom responsive CSS (`src/index.css` & `src/landing.css`, no external UI framework)

## Features

- **Ghost Content API with RSS Fallback:** `/api/feed` fetches all published Ghost posts via `/ghost/api/content/posts/?limit=all` when `GHOST_CONTENT_API_KEY` is configured (bypassing Ghost's 15-post `/rss/` limit), and automatically falls back to `/rss/` if the key is unset or the API fails.
- **Dynamic Portal Landing Page:**
  - Hero banner carousel powered exclusively by `BERITA`-category posts from the feed (latest 5 slides with feature-image backdrop).
  - Scrollable **Linimasa** (upcoming events), **Quick Links / Layanan Utama**, **Berita Terkini BKPSDM**, ASN statistics, and related agency links.
- **Articles Directory with Search & Pagination:**
  - Global header search (`?q=...`) filtering by title, excerpt, and category.
  - URL-synced pagination (`?page=...`, 6 articles per page) that preserves active search queries.
- **Article Detail View:** Sanitizes HTML via `DOMPurify` and automatically extracts embedded `"Sumber asli"` source links from imported articles.
- **Organization Profile Page:** Vision, mission, interactive organizational structure (links directly to filtered news), contact details, and Open Data Sukabumi portal link.
- **Content Updater CLI:** Idempotent Ghost post syncing by slug from RSS URLs, local XML files, or JSON files (see `content-updater/instruction.md`).

## Project Structure

```text
org-profile-page/
├── sukabumi-rss/                 # Web portal & API server
│   ├── api/
│   │   └── feed.ts               # /api/feed handler (Ghost Content API + RSS fallback)
│   ├── src/
│   │   ├── components/
│   │   │   └── layout.tsx        # Topbar, search, navigation header, and footer
│   │   ├── data/
│   │   │   ├── landing.ts        # Static landing sections (events, quick links, stats)
│   │   │   └── profile.ts        # Organization profile (vision, mission, leadership)
│   │   ├── hooks/
│   │   │   ├── useFeed.ts        # Fetches /api/feed (auto-detects Ghost JSON vs RSS XML)
│   │   │   └── useArticle.ts     # Looks up a single article by slug
│   │   ├── lib/
│   │   │   ├── parseGhost.ts     # Ghost Content API JSON -> FeedItem[]
│   │   │   ├── parseRss.ts       # RSS XML -> FeedItem[] & external source extraction
│   │   │   └── format.ts         # Indonesian date formatting & HTML stripping
│   │   ├── pages/
│   │   │   ├── Home.tsx          # Landing portal with BERITA-only hero carousel
│   │   │   ├── Article.tsx       # Searchable, paginated articles grid
│   │   │   ├── ArticleDetail.tsx # Sanitized article reader
│   │   │   └── About.tsx         # Organization profile page
│   │   ├── types/
│   │   │   └── feed.ts           # FeedItem & UseFeedResult types
│   │   ├── index.css             # Base & page styles
│   │   ├── landing.css           # Portal shell, landing, and pagination styles
│   │   ├── App.tsx               # React Router routes
│   │   └── main.tsx              # App entry point
│   ├── .env.example              # Environment variable template
│   ├── server.ts                 # Express 5 server (production static + /api/feed)
│   ├── vite.config.ts            # Vite config (runs api/feed.ts middleware in dev)
│   ├── Dockerfile                # Multi-stage Docker build (Fly.io / containers)
│   ├── fly.toml                  # Fly.io app configuration
│   └── tsconfig.*.json           # TypeScript configurations (app & node)
└── content-updater/              # Ghost Admin API sync CLI
    ├── update.mjs                # CLI entry point (check, list, sync, sync-rss, delete)
    ├── ghost-client.mjs          # Zero-dependency Ghost Admin API JWT client
    ├── rss-parser.mjs            # RSS 2.0 XML parser for Ghost imports
    ├── instruction.md            # Step-by-step sync guide
    └── README.md                 # CLI quick reference
```

## Local Development

### Prerequisites

- Node.js v20 or higher
- npm
- A running Ghost instance (default: `http://localhost:2368`)

### 1. Configure Environment Variables

In `sukabumi-rss/`, copy `.env.example` to `.env`:

```bash
cd sukabumi-rss
cp .env.example .env
```

Edit `.env`:

```env
# Base URL of your Ghost instance
GHOST_URL=http://localhost:2368

# Ghost Content API Key (Ghost Admin -> Settings -> Integrations -> Custom Integration)
# Leave empty to fall back to Ghost RSS (/rss/, limited to the latest 15 posts)
GHOST_CONTENT_API_KEY=your_content_api_key

# Optional custom RSS fallback URL (defaults to ${GHOST_URL}/rss/)
# FEED_URL=http://localhost:2368/rss/
```

### 2. Install & Run

```bash
cd sukabumi-rss
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

> **Note:** In development, `vite.config.ts` mounts `api/feed.ts` directly as Vite server middleware and loads `.env` / `.env.local` server-side. Check the `X-Feed-Source` response header on `/api/feed` (`ghost-content-api`, `rss`, or `rss-fallback`) to verify which upstream source is active.

### 3. Sync Content into Ghost (Optional)

To import articles from an external RSS feed or JSON file into Ghost, see `content-updater/instruction.md`:

```bash
cd content-updater
node update.mjs check
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed/
```

## Security

- **XSS Sanitization:** Article HTML from Ghost/RSS is sanitized with `DOMPurify` in `src/pages/ArticleDetail.tsx` before rendering.
- **Server-Side API Keys:** `GHOST_CONTENT_API_KEY` is read exclusively by `api/feed.ts` on the server and is never bundled into the browser client. Local `.env` files are ignored by Git.
- **Content Security Policy (CSP):** `api/feed.ts` attaches a strict CSP header with a per-request cryptographic nonce.

## Deployment

### Option 1: Fly.io (Docker)

Uses the multi-stage `sukabumi-rss/Dockerfile`, `fly.toml`, and Express 5 (`server.ts`).

```bash
cd sukabumi-rss
flyctl auth login
flyctl secrets set GHOST_URL=https://your-ghost-domain GHOST_CONTENT_API_KEY=your_content_api_key
flyctl deploy
```

### Option 2: Vercel

Vercel detects the Vite frontend and deploys `api/feed.ts` as a Serverless Function.

1. Import the repository into Vercel and set the **Root Directory** to `sukabumi-rss`.
2. Add `GHOST_URL` and `GHOST_CONTENT_API_KEY` (and optionally `FEED_URL`) under **Project Settings → Environment Variables**.
3. Deploy — Vite builds the app and `/api/feed` serves requests automatically.

### Option 3: Standard VPS (Ubuntu / Nginx)

1. Install Node.js v20+, Git, Nginx, and PM2 (`npm install -g pm2 tsx`).
2. Clone the repo, configure `sukabumi-rss/.env`, and build:
   ```bash
   cd sukabumi-rss
   npm ci
   npm run build
   ```
3. Start the Express 5 server:
   ```bash
   pm2 start npm --name "bkpsdm-app" -- start
   ```
4. Reverse-proxy port `80`/`443` to `http://localhost:3000` with Nginx and enable SSL via Certbot.

> **Express 5 Note:** `server.ts` uses a regex SPA fallback (`/(.*)/`) compatible with Express 5 instead of the legacy `*` wildcard.

## Scripts (`sukabumi-rss/`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite dev server (`--host`) with `/api/feed` middleware. |
| `npm run build` | Builds the production frontend bundle into `dist/`. |
| `npm run lint` | Runs ESLint across the project. |
| `npm run preview` | Previews the built production bundle locally. |
| `npm start` | Starts the Express 5 production server (`tsx server.ts`) on port `3000`. |

## License

Created for the internal and public portal of **BKPSDM Kota Sukabumi**.
>>>>>>> 846dd3d (update readme)
