# Ghost Content Updater

Zero-dependency Node.js CLI for creating, updating, listing, and deleting posts on your local Ghost blog via the Ghost Admin API — from either local JSON files or external/local RSS XML feeds.

## Setup

1. Open Ghost Admin Integrations: `http://localhost:2368/ghost/#/settings/integrations`
2. Click **Add custom integration** (e.g. name it `Content Updater`).
3. Copy the **Admin API Key** (`{id}:{secret}`).
4. Create `.env` from `.env.example` and paste your key:
   ```bash
   cp .env.example .env
   # Edit .env and set GHOST_ADMIN_API_KEY=...
   ```

## Usage

```bash
# 1. Verify connection and API key
node update.mjs check

# 2. List existing posts in Ghost
node update.mjs list

# 3. Preview syncing from an RSS XML URL (no API call)
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed/ --dry-run

# 4. Import/update posts directly from Sukabumi Times RSS into Ghost
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed/ --limit 5

# 5. Import as drafts or from a local .xml file
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed/ --status draft
node update.mjs sync-rss ./feed.xml

# 6. Sync local JSON posts (creates new or updates existing by slug)
node update.mjs sync posts/sample-posts.json

# 7. Delete a post by slug
node update.mjs delete <slug>
```

## Notes on RSS XML Sync
- Automatically parses `<title>`, `<link>` (used for idempotent `slug`), `<pubDate>` (preserved as `published_at`), `<content:encoded>` / `<description>`, `<category>` (mapped to Ghost tags), and `<media:content>` / `<enclosure>` / first `<img>` (mapped to `feature_image`).
- Re-running `sync-rss` updates existing posts by slug instead of creating duplicates. Pass `--skip-existing` to only create new posts and preserve any manual edits made in Ghost Admin.
- Use `--no-source-link` if you don't want the original source link appended at the end of imported posts.
