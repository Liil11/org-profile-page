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
