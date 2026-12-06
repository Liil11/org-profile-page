#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GhostAdminClient } from './ghost-client.mjs';
import { parseRssToGhostPosts } from './rss-parser.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadEnvFile(envPath) {
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(resolve(__dirname, '.env'));

const GHOST_URL = process.env.GHOST_URL || 'http://localhost:2368';
const GHOST_ADMIN_API_KEY = process.env.GHOST_ADMIN_API_KEY || '';

function printHelp() {
  console.log(`
Ghost Content Updater
=====================
Usage:
  node update.mjs check                               Verify Ghost URL & Admin API key
  node update.mjs list                                List all posts in Ghost
  node update.mjs sync [file.json|file.xml|url]       Create or update posts from JSON or RSS XML
  node update.mjs sync-rss <rss-url|file.xml>         Fetch RSS/XML feed and sync posts into Ghost
  node update.mjs delete <slug>                       Delete a post by slug

Options for sync / sync-rss:
  --dry-run             Preview parsed posts without calling Ghost Admin API
  --skip-existing       Only create new posts; do not overwrite existing slugs
  --status <status>     Override post status (published | draft)
  --limit <n>           Only sync the first N posts
  --no-source-link      Do not append original source link to imported RSS HTML

Environment (.env):
  GHOST_URL             Default: http://localhost:2368
  GHOST_ADMIN_API_KEY   Format: {id}:{secret} from Ghost Settings -> Integrations
`);
}

function requireClient() {
  if (!GHOST_ADMIN_API_KEY) {
    console.error(
      'Missing GHOST_ADMIN_API_KEY. Copy .env.example to .env and add your Ghost Admin API key.'
    );
    process.exit(1);
  }
  return new GhostAdminClient({
    url: GHOST_URL,
    adminApiKey: GHOST_ADMIN_API_KEY,
  });
}

function parseFlagValue(args, flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : undefined;
}

function getPositionalArgs(args) {
  const flagsWithValues = new Set(['--status', '--limit']);
  const result = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (flagsWithValues.has(arg)) {
      i++; // skip value
      continue;
    }
    if (arg.startsWith('--')) continue;
    result.push(arg);
  }
  return result;
}

async function loadPostsFromSource(source, { forceRss, includeSourceLink }) {
  const isUrl = /^https?:\/\//i.test(source);
  const isXml = forceRss || isUrl || /\.xml$/i.test(source);

  if (isXml) {
    let xml;
    if (isUrl) {
      const res = await fetch(source, {
        headers: { 'User-Agent': 'bkpsdm-ghost-content-updater/1.0' },
      });
      if (!res.ok) {
        throw new Error(`Failed to fetch RSS feed (${res.status} ${res.statusText}): ${source}`);
      }
      xml = await res.text();
    } else {
      const filePath = resolve(process.cwd(), source);
      if (!existsSync(filePath)) {
        throw new Error(`XML file not found: ${filePath}`);
      }
      xml = readFileSync(filePath, 'utf8');
    }
    return parseRssToGhostPosts(xml, { includeSourceLink });
  }

  const filePath = resolve(process.cwd(), source);
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  const posts = JSON.parse(readFileSync(filePath, 'utf8'));
  if (!Array.isArray(posts)) {
    throw new Error('Expected JSON file to contain an array of post objects.');
  }
  return posts;
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '-h' || command === '--help') {
    printHelp();
    return;
  }

  if (command === 'check') {
    const client = requireClient();
    const site = await client.getSite();
    console.log(`Connected to Ghost: "${site.title}" (${site.url}) - v${site.version}`);
    return;
  }

  if (command === 'list') {
    const client = requireClient();
    const posts = await client.listPosts();
    if (posts.length === 0) {
      console.log('No posts found.');
      return;
    }
    for (const p of posts) {
      console.log(`[${p.status.padEnd(9)}] ${p.slug} — ${p.title}`);
    }
    console.log(`\nTotal: ${posts.length} post(s)`);
    return;
  }

  if (command === 'sync' || command === 'sync-rss') {
    const subArgs = args.slice(1);
    const dryRun = subArgs.includes('--dry-run');
    const skipExisting = subArgs.includes('--skip-existing');
    const includeSourceLink = !subArgs.includes('--no-source-link');
    const statusOverride = parseFlagValue(subArgs, '--status');
    const limitRaw = parseFlagValue(subArgs, '--limit');
    const limit = limitRaw ? Number.parseInt(limitRaw, 10) : undefined;
    const positional = getPositionalArgs(subArgs);

    const source =
      positional[0] ||
      (command === 'sync-rss'
        ? 'https://sukabumitimes.com/tag/bkpsdm/feed/'
        : resolve(__dirname, 'posts/sample-posts.json'));

    let posts = await loadPostsFromSource(source, {
      forceRss: command === 'sync-rss',
      includeSourceLink,
    });

    if (limit && Number.isFinite(limit) && limit > 0) {
      posts = posts.slice(0, limit);
    }

    if (posts.length === 0) {
      console.log(`No posts found in source: ${source}`);
      return;
    }

    if (dryRun) {
      console.log(
        `[DRY RUN] Would sync ${posts.length} post(s) from ${source} to ${GHOST_URL}${skipExisting ? ' (skip-existing)' : ''}:`
      );
      for (const p of posts) {
        const st = statusOverride || p.status || 'published';
        const dateStr = p.published_at ? ` (${p.published_at.slice(0, 10)})` : '';
        console.log(`  - [${st}]${dateStr} ${p.slug}: ${p.title}`);
      }
      return;
    }

    const client = requireClient();
    const counts = { created: 0, updated: 0, skipped: 0 };
    for (const rawPost of posts) {
      const post = statusOverride ? { ...rawPost, status: statusOverride } : rawPost;
      const result = await client.upsertPost(post, { skipExisting });
      counts[result.action] = (counts[result.action] || 0) + 1;
      console.log(`[${result.action.toUpperCase()}] ${result.post.slug} — ${result.post.title}`);
    }
    console.log(
      `\nDone. Created: ${counts.created}, Updated: ${counts.updated}, Skipped: ${counts.skipped}.`
    );
    return;
  }

  if (command === 'delete') {
    const slug = args[1];
    if (!slug) {
      console.error('Usage: node update.mjs delete <slug>');
      process.exit(1);
    }
    const client = requireClient();
    const res = await client.deletePostBySlug(slug);
    if (res.deleted) {
      console.log(`[DELETED] ${slug} (id: ${res.id})`);
    } else {
      console.log(`Post not found: ${slug}`);
    }
    return;
  }

  console.error(`Unknown command: ${command}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
