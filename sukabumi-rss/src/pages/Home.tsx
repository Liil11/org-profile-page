import { Link } from 'react-router-dom';
import { useFeed } from '../hooks/useFeed';

export function Home() {
  const { items, loading, error } = useFeed();
  // Grab the first 3-4 items for the horizontal list
  const latest = items.slice(0, 4);

  // Placeholder image for feed avatars since XML doesn't guarantee one
  const fallbackImg = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0VW36imPBYxG_Lh5Yi9IQJo1UAKpw-TH7vLyK_F4INQ&s=10';

  return (
    <div className="container">
      {/* HERO SECTION */}
      <section style={{ textAlign: 'center', paddingTop: '40px' }}>
        
        {/* Masked Text */}
        <h1 className="hero-mask">
          BKPSDM<br />KOTA<br />SUKABUMI
        </h1>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '24px' }}>
          <Link to="/articles" className="btn btn-primary">
            Lihat Artikel
          </Link>
          <Link to="/about" className="btn btn-outline">
            Profil Kami
          </Link>
        </div>
      </section>

      {/* HORIZONTAL FEED SECTION */}
      <section style={{ marginTop: '80px' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '24px', textAlign: 'center' }}>
          BERITA <span style={{ color: '#0044cc' }}>TERBARU</span>
        </h2>

        {loading && <p style={{ textAlign: 'center' }}>Memuat berita...</p>}
        {error && <p style={{ color: 'red', textAlign: 'center' }}>Gagal memuat: {error.message}</p>}
        
        {!loading && !error && (
          <div style={{ 
            display: 'grid', 
            /* 2 columns on desktop, 1 on mobile */
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
            gap: '24px',
            marginTop: '32px'
          }}>
            {latest.map((item) => (
              <Link 
                to={`/articles/${item.slug}`} 
                key={item.id} 
                className="feed-card"
                style={{
                  /* Overriding horizontal-feed styles for the grid */
                  minWidth: 'auto',
                  maxWidth: 'none',
                  padding: '16px',
                  border: '1px solid var(--border-color)',
                  borderRadius: '16px',
                  backgroundColor: '#fff',
                  transition: 'transform 0.2s, boxShadow 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Circular Image/Avatar */}
                <img 
                  src={fallbackImg} 
                  alt="" 
                  className="feed-avatar" 
                />
                
                <div className="feed-content">
                  {/* Category Text (uses blue gradient) */}
                  <div className="feed-category">
                    {item.categories[0] || 'BERITA TERBARU'}
                  </div>
                  {/* Title */}
                  <h3 className="feed-title" style={{ textTransform: 'none', letterSpacing: 'normal' }}>
                    {item.title}
                  </h3>
                </div>

                {/* Arrow Button */}
                <div className="feed-arrow">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* IMPACT / ABOUT SECTION */}
      <section style={{ textAlign: 'center', marginTop: '100px', marginBottom: '60px' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 900 }}>
          VISI <span style={{ 
            background: 'var(--blue-grad)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent' 
          }}>&</span> MISI
        </h2>
        <p style={{ maxWidth: '600px', margin: '20px auto', color: 'var(--text-muted)' }}>
          Mewujudkan Aparatur Sipil Negara bernilai dasar BerAKHLAK untuk mendukung terwujudnya Kota Sukabumi yang maju dan sejahtera.
        </p>
      </section>
    </div>
  );
}