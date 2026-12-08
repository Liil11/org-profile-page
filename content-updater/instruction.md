# Content Update Instructions

Step-by-step guide for updating Ghost blog content using `update.mjs`.

## Prerequisites

1. Make sure Ghost is running (default: `http://localhost:2368`).
2. Ensure `.env` exists in `content-updater/` with valid credentials:
   ```env
   GHOST_URL=http://localhost:2368
   GHOST_ADMIN_API_KEY=<id>:<secret>
   ```
   You can get the Admin API Key from Ghost Admin → **Settings → Integrations → Add custom integration**.
3. Open a terminal in the `content-updater` directory:
   ```bash
   cd /home/ilham/projects/org-profile-page/content-updater
   ```

---

## Standard Step-by-Step Procedure (RSS Sync)

### Step 1: Verify Ghost Connection
Confirm that Ghost is reachable and your Admin API key is valid:
```bash
node update.mjs check
```

### Step 2: Preview the Feed (Dry Run)
Inspect which posts will be imported without modifying Ghost:
```bash
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed --dry-run
```

### Step 3: Sync Content into Ghost
Create new posts and update existing ones (matched by `slug`):
```bash
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed
```

### Step 4: Verify Synced Posts
List all posts currently in Ghost to confirm the update:
```bash
node update.mjs list
```

---

## Other Common Cases

### 1. Skip Existing Posts (Keep Manual Edits)
Only import new posts and leave any posts that already exist in Ghost untouched:
```bash
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed --skip-existing
```

### 2. Import as Drafts (Review Before Publishing)
Import posts with `draft` status so you can review or edit them in Ghost Admin before publishing:
```bash
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed --status draft
```

### 3. Limit Number of Posts Imported
Sync only the first `N` posts from the feed (e.g., latest 5 posts):
```bash
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed --limit 5
```

### 4. Omit Original Source Link
Prevent appending the `"Sumber asli: <url>"` line at the bottom of imported posts:
```bash
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed --no-source-link
```

### 5. Combine Multiple Options
Flags can be combined freely. For example, import up to 5 new posts as drafts without overwriting existing posts or adding the source link:
```bash
node update.mjs sync-rss https://sukabumitimes.com/tag/bkpsdm/feed --skip-existing --status draft --limit 5 --no-source-link
```

### 6. Sync from a Different RSS URL
Replace the URL with any valid RSS 2.0 feed:
```bash
node update.mjs sync-rss https://example.com/feed/
```
*(If you omit the URL, `sync-rss` defaults to `https://sukabumitimes.com/tag/bkpsdm/feed/`.)*

### 7. Sync from a Local RSS `.xml` File
Useful if the remote feed is slow or downloaded beforehand:
```bash
node update.mjs sync-rss ./feed.xml
```

### 8. Sync from a Local `.json` File
Import or update posts defined in a JSON array:
```bash
node update.mjs sync posts/my-posts.json
```
Example JSON structure:
```json
[
  {
    "slug": "example-post-slug",
    "title": "Example Post Title",
    "html": "<p>Post body in HTML.</p>",
    "excerpt": "Short summary (max 300 characters).",
    "feature_image": "https://example.com/image.jpg",
    "tags": ["Berita", "BKPSDM"],
    "published_at": "2025-10-31T08:00:00.000Z",
    "status": "published"
  }
]
```

### 9. Delete a Post by Slug
Find the post slug with `node update.mjs list`, then delete it:
```bash
node update.mjs delete <slug>
```

---

## Command & Flag Reference

| Command / Flag | Description |
| --- | --- |
| `node update.mjs check` | Verify `GHOST_URL` and `GHOST_ADMIN_API_KEY` |
| `node update.mjs list` | List all posts in Ghost with status and slug |
| `node update.mjs sync-rss <url\|file.xml>` | Fetch RSS/XML feed and create/update posts |
| `node update.mjs sync <file.json\|file.xml\|url>` | Create/update posts from JSON or RSS XML |
| `node update.mjs delete <slug>` | Delete a post from Ghost by slug |
| `--dry-run` | Preview parsed posts without calling the Ghost API |
| `--skip-existing` | Only create new posts; skip existing slugs |
| `--status <published\|draft>` | Override post publish status |
| `--limit <n>` | Only process the first `n` posts |
| `--no-source-link` | Do not append original source link to imported RSS HTML |
| `--help` | Show CLI usage help |

---

## Troubleshooting

- **`Missing GHOST_ADMIN_API_KEY`**: Check that `.env` exists in `content-updater/` and contains `GHOST_ADMIN_API_KEY={id}:{secret}`.
- **`Error: fetch failed`**: Verify that Ghost is running at `GHOST_URL` (`http://localhost:2368`) and that you have network access to the RSS URL.
- **Slow RSS fetch**: Some external feeds may take up to ~1 minute to respond. Wait for the command to finish, or download the XML locally and run `node update.mjs sync-rss ./feed.xml`.
