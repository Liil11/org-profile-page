import { Link, useSearchParams } from 'react-router-dom';
import { useFeed } from '../hooks/useFeed';
import { formatDate } from '../lib/format';

const ITEMS_PER_PAGE = 6;

// Deterministic random image per article when RSS item has no feature image
const imageFor = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/400`;

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [1];

  if (current > 3) {
    pages.push('ellipsis');
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push('ellipsis');
  }

  pages.push(total);
  return pages;
}

export function Article() {
  const { items, loading, error } = useFeed();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawQ = searchParams.get('q') ?? '';
  const q = rawQ.trim().toLowerCase();

  const filtered = q
    ? items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.categories.some((c) => c.toLowerCase().includes(q))
      )
    : items;

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const currentPage = Number.isFinite(rawPage)
    ? Math.min(Math.max(1, rawPage), totalPages)
    : 1;

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const showStart = filtered.length === 0 ? 0 : startIndex + 1;
  const showEnd = Math.min(startIndex + ITEMS_PER_PAGE, filtered.length);

  function goToPage(page: number) {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    const nextParams = new URLSearchParams(searchParams);
    if (nextPage <= 1) {
      nextParams.delete('page');
    } else {
      nextParams.set('page', String(nextPage));
    }
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="container article-page">
      <h1 className="article-heading">
        {q ? `HASIL PENCARIAN: "${rawQ}"` : 'SEMUA BERITA'}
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
        {paginatedItems.map((item) => (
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

      {!loading && !error && totalPages > 1 && (
        <nav className="pagination" aria-label="Navigasi halaman berita">
          <p className="pagination-info">
            Menampilkan {showStart}–{showEnd} dari {filtered.length} berita
          </p>

          <div className="pagination-controls">
            <button
              type="button"
              className="pagination-btn pagination-nav"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Halaman sebelumnya"
            >
              ← Sebelumnya
            </button>

            <div className="pagination-pages">
              {getPageNumbers(currentPage, totalPages).map((entry, idx) =>
                entry === 'ellipsis' ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="pagination-ellipsis"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    className={`pagination-btn${entry === currentPage ? ' is-active' : ''}`}
                    onClick={() => goToPage(entry)}
                    aria-current={entry === currentPage ? 'page' : undefined}
                    aria-label={`Halaman ${entry}`}
                  >
                    {entry}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              className="pagination-btn pagination-nav"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Halaman berikutnya"
            >
              Berikutnya →
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
