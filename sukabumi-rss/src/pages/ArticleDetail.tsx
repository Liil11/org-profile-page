import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { useArticle } from '../hooks/useArticle';
import { formatDate } from '../lib/format';

export function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { article, loading, error } = useArticle(slug);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '60px' }}>
        <p>Memuat...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="container" style={{ paddingTop: '60px' }}>
        <p style={{ color: 'red' }}>Error: {error.message}</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container" style={{ paddingTop: '60px' }}>
        <p>Artikel tidak ditemukan.</p>
        <Link to="/articles" className="btn btn-outline" style={{ marginTop: '20px' }}>
          Kembali
        </Link>
      </div>
    );
  }

  const clean = DOMPurify.sanitize(article.content);
  const targetUrl = article.sourceUrl || article.link;
  const targetLabel = article.sourceName || 'Ghost Blog';

  return (
    <div className="container article-detail">
      <Link
        to="/articles"
        style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}
      >
        ← Kembali ke Artikel
      </Link>

      <div className="feed-category" style={{ marginTop: '32px' }}>
        {article.categories[0] || 'ARTIKEL'}
      </div>

      <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginTop: '8px', marginBottom: '16px' }}>
        {article.title}
      </h1>

      <p
        style={{
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          marginBottom: '40px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '20px',
        }}
      >
        Dipublikasikan pada {formatDate(article.pubDate)} · Oleh {article.author}
      </p>

      <div className="article-body" dangerouslySetInnerHTML={{ __html: clean }} />

      <div className="article-source">
        <p style={{ marginBottom: '16px', fontWeight: 600 }}>
          Baca artikel asli di {targetLabel}?
        </p>
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          Kunjungi Sumber
        </a>
      </div>
    </div>
  );
}
