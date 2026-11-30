import { Link } from 'react-router-dom';
import { useFeed } from '../hooks/useFeed';
import { formatDate } from '../lib/format';

// Deterministic random image per article: same slug always gets same photo
const imageFor = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/400`;

export function Article() {
  const { items, loading, error } = useFeed();

  return (
    <div className="container" style={{ paddingTop: '60px' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '40px' }}>SEMUA BERITA</h1>
      
      {loading && <p>Memuat data...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '40px' }}>
        {items.map((item) => (
          <Link to={`/articles/${item.slug}`} key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <img
              src={imageFor(`90`+item.slug || item.id)}
              alt=""
              loading="lazy"
              style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '16px' }}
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