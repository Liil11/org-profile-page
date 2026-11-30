import { Link } from 'react-router-dom';
import { useFeed } from '../hooks/useFeed';
import { formatDate } from '../lib/format';

// Deterministic random image per article: same slug always gets same photo
const imageFor = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/400`;

export function Article() {
  const { items, loading, error } = useFeed();

  return (
    <div className="container article-page">
      <h1 className="article-heading">SEMUA BERITA</h1>

      {loading && <p>Memuat data...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>}

      <div className="article-grid">
        {items.map((item) => (
          <Link to={`/articles/${item.slug}`} key={item.id} className="article-card">

            <img
              src={imageFor(`90`+item.slug || item.id)}
              alt=""
              loading="lazy"
              className="article-thumb"
            />

            <div>
              <div className="feed-category">{item.categories[0] || 'BERITA'}</div>
              <h2 style={{ fontSize: '1.25rem', textTransform: 'none', letterSpacing: 'normal', marginTop: '8px' }}>
                {item.title}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                {formatDate(item.pubDate)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}