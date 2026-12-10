import { Link, useSearchParams } from 'react-router-dom';
import { useFeed } from '../hooks/useFeed';
import { formatDate, stripHtml } from '../lib/format';
import { extractAttachments, type AttachmentFile } from '../lib/attachments';
import { sanitizeSlug } from '../lib/sanitize';


const ITEMS_PER_PAGE = 9;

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

function getSummary(description: string, content: string): string {
  if (description.trim()) {
    return stripHtml(description);
  }
  if (!content || typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(content, 'text/html');
  for (const card of doc.querySelectorAll('.kg-file-card')) {
    card.remove();
  }
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function extensionVariant(ext: string): string {
  const upper = ext.toUpperCase();
  if (upper === 'PDF') return 'is-pdf';
  if (upper === 'DOC' || upper === 'DOCX' || upper === 'ODT' || upper === 'RTF') {
    return 'is-doc';
  }
  if (upper === 'XLS' || upper === 'XLSX' || upper === 'ODS' || upper === 'CSV') {
    return 'is-xls';
  }
  return '';
}

function DownloadIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function AttachmentBox({ file }: { file: AttachmentFile }) {
  const metaParts: string[] = [];
  if (file.filename && file.filename !== file.title) {
    metaParts.push(file.filename);
  }
  if (file.size) {
    metaParts.push(file.size);
  }

  return (
    <div className="regulasi-file-item">
      <div className="regulasi-file-left">
        <span className={`regulasi-file-ext ${extensionVariant(file.extension)}`.trim()}>
          {file.extension}
        </span>
        <div className="regulasi-file-info">
          <div className="regulasi-file-title" title={file.title}>
            {file.title}
          </div>
          {file.caption && (
            <p className="regulasi-file-caption" title={file.caption}>
              {file.caption}
            </p>
          )}
          {metaParts.length > 0 && (
            <div className="regulasi-file-meta" title={metaParts.join(' · ')}>
              {metaParts.join(' · ')}
            </div>
          )}
        </div>
      </div>

      <a
        href={file.url}
        download={file.filename || true}
        target="_blank"
        rel="noopener noreferrer"
        className="regulasi-download-btn"
        aria-label={`Unduh ${file.title}`}
      >
        <DownloadIcon />
        <span>Unduh</span>
      </a>
    </div>
  );
}

export function Regulasi() {
  const { items, loading, error } = useFeed();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawQ = searchParams.get('q') ?? '';
  const q = rawQ.trim().toUpperCase();

  const regulasiEntries = items
    .filter((item) =>
      item.categories.some((c) => c.trim().toUpperCase() === 'REGULASI-BKPSDM' )
    )
    .map((item) => ({
      item,
      summary: getSummary(item.description, item.content),
      attachments: extractAttachments(item.content),
    }));

  const filtered = q
    ? regulasiEntries.filter(
        ({ item, attachments }) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.categories.some((c) => c.toLowerCase().includes(q)) ||
          attachments.some(
            (f) =>
              f.title.toLowerCase().includes(q) ||
              f.filename.toLowerCase().includes(q)
          )
      )
    : regulasiEntries;

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const currentPage = Number.isFinite(rawPage)
    ? Math.min(Math.max(1, rawPage), totalPages)
    : 1;

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedEntries = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);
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
    <div className="container article-page regulasi-page">
      <h1 className="article-heading">
        {q ? `HASIL PENCARIAN REGULASI: "${rawQ}"` : 'REGULASI'}
      </h1>

      {loading && <p>Memuat data...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p style={{ color: 'var(--text-muted)' }}>
          {q ? (
            <>
              Tidak ada regulasi yang cocok.{' '}
              <Link to="/regulasi" style={{ color: 'var(--navy)', fontWeight: 600 }}>
                Lihat semua regulasi
              </Link>
            </>
          ) : (
            'Belum ada regulasi yang dipublikasikan.'
          )}
        </p>
      )}

      <div className="regulasi-list">
        {paginatedEntries.map(({ item, summary, attachments }) => (
          <article key={item.id} className="regulasi-box">
            <div className="regulasi-box-head">
              <div className="regulasi-box-meta">
                <span className="regulasi-badge">
                  {item.categories.find((c) => c.trim().toLowerCase() === 'regulasi') ||
                    'REGULASI'}
                </span>
                <time className="regulasi-date">{formatDate(item.pubDate)}</time>
                {attachments.length > 0 && (
                  <span className="regulasi-count">
                    {attachments.length} Lampiran
                  </span>
                )}
              </div>

              <h2 className="regulasi-title">
                <Link to={`/articles/${sanitizeSlug(item.slug)}`} title={item.title}>
                  {item.title}
                </Link>
              </h2>

              {summary && <p className="regulasi-desc">{summary}</p>}
            </div>

            {attachments.length > 0 ? (
              <div className="regulasi-attachments">
                {attachments.map((file) => (
                  <AttachmentBox key={file.url} file={file} />
                ))}
              </div>
            ) : (
              <div className="regulasi-empty-files">
                <span>Tidak ada file lampiran.</span>
                <Link
                  to={`/articles/${sanitizeSlug(item.slug)}`}
                  className="regulasi-detail-link"
                >
                  Baca Detail →
                </Link>
              </div>
            )}
          </article>
        ))}
      </div>

      {!loading && !error && totalPages > 1 && (
        <nav className="pagination" aria-label="Navigasi halaman regulasi">
          <p className="pagination-info">
            Menampilkan {showStart}–{showEnd} dari {filtered.length} regulasi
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
