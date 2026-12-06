import { createHmac } from 'node:crypto';

/**
 * Generates a short-lived HS256 JWT for the Ghost Admin API.
 * @param {string} adminApiKey Format: "{id}:{hexSecret}"
 */
export function createGhostToken(adminApiKey) {
  const parts = adminApiKey.split(':');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error(
      'Invalid GHOST_ADMIN_API_KEY format. Expected "{id}:{secret}" from Ghost Settings -> Integrations.'
    );
  }
  const [id, secret] = parts;

  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT', kid: id })
  ).toString('base64url');

  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({ iat: now, exp: now + 300, aud: '/admin/' })
  ).toString('base64url');

  const signature = createHmac('sha256', Buffer.from(secret, 'hex'))
    .update(`${header}.${payload}`)
    .digest('base64url');

  return `${header}.${payload}.${signature}`;
}

export class GhostAdminClient {
  /**
   * @param {{ url: string; adminApiKey: string }} config
   */
  constructor({ url, adminApiKey }) {
    this.baseUrl = url.replace(/\/+$/, '');
    this.adminApiKey = adminApiKey;
  }

  async request(path, options = {}) {
    const token = createGhostToken(this.adminApiKey);
    const url = `${this.baseUrl}/ghost/api/admin${path}`;

    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Ghost ${token}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (res.status === 204) return null;

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text };
    }

    if (!res.ok) {
      const msg =
        data?.errors?.[0]?.message ||
        data?.errors?.[0]?.context ||
        `HTTP ${res.status} ${res.statusText}`;
      const err = new Error(msg);
      err.status = res.status;
      err.details = data;
      throw err;
    }

    return data;
  }

  async getSite() {
    const data = await this.request('/site/');
    return data.site;
  }

  async listPosts() {
    const data = await this.request('/posts/?limit=all&formats=html');
    return data.posts || [];
  }

  async getPostBySlug(slug) {
    try {
      const data = await this.request(
        `/posts/slug/${encodeURIComponent(slug)}/?formats=html`
      );
      return data.posts?.[0] ?? null;
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  }

  /**
   * Creates a post if slug does not exist, or updates it if it does.
   * When skipExisting is true, existing posts are left untouched.
   */
  async upsertPost(post, { skipExisting = false } = {}) {
    const existing = post.slug ? await this.getPostBySlug(post.slug) : null;

    if (existing && skipExisting) {
      return { action: 'skipped', post: existing };
    }

    const payload = {
      title: post.title,
      slug: post.slug,
      html: post.html,
      status: post.status || 'published',
      published_at: post.published_at || undefined,
      custom_excerpt: post.excerpt ? post.excerpt.slice(0, 300) : undefined,
      feature_image: post.feature_image || undefined,
      tags: Array.isArray(post.tags)
        ? post.tags.map((t) => (typeof t === 'string' ? { name: t } : t))
        : undefined,
    };

    if (existing) {
      const data = await this.request(`/posts/${existing.id}/?source=html`, {
        method: 'PUT',
        body: JSON.stringify({
          posts: [{ ...payload, updated_at: existing.updated_at }],
        }),
      });
      return { action: 'updated', post: data.posts[0] };
    }

    const data = await this.request('/posts/?source=html', {
      method: 'POST',
      body: JSON.stringify({ posts: [payload] }),
    });
    return { action: 'created', post: data.posts[0] };
  }

  async deletePostBySlug(slug) {
    const existing = await this.getPostBySlug(slug);
    if (!existing) return { deleted: false, slug };
    await this.request(`/posts/${existing.id}/`, { method: 'DELETE' });
    return { deleted: true, slug, id: existing.id };
  }
}
