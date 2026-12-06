import { Link, useSearchParams } from 'react-router-dom';
import { useFeed } from '../hooks/useFeed';
import { formatDate } from '../lib/format';

// Deterministic random image per article when RSS item has no feature image
const imageFor = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/400`;

export function Article() {
  const { items, loading, error } = useFeed();
  const [searchParams] = useSearchParams();
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

  const filtered = q
    ? items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.categories.some((c) => c.toLowerCase().includes(q))
      )
    : items;

  return (
    <div className="container article-page">
      <h1 className="article-heading">
        {q ? `HASIL PENCARIAN: "${searchParams.get('q')}"` : 'SEMUA BERITA'}
      </h1>

      {loading && <p>Memuat data...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p style={{ color: 'var(--text-muted)' }}>
          Tidak ada berita yang cocok.{' '}
          {q && (
            <Link to="/articles" style={{ color: 'var(--navy)', fontWeight: 600 }}>
              Lihat semua berita
            </Link>
          )}
        </p>
      )}

      <div className="article-grid">
        {filtered.map((item) => (
          <Link to={`/articles/${item.slug}`} key={item.id} className="article-card">
            <img
              src={item.image || imageFor(`90${item.slug || item.id}`)}
              alt={item.title}
              loading="lazy"
              className="article-thumb"
            />

            <div>
              <div className="feed-category">{item.categories[0] || 'BERITA'}</div>
              <h2
                style={{
                  fontSize: '1.25rem',
                  textTransform: 'none',
                  letterSpacing: 'normal',
                  marginTop: '8px',
                }}
              >
                {item.title}
              </h2>
              <p
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                  marginTop: '8px',
                }}
              >
                {formatDate(item.pubDate)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
