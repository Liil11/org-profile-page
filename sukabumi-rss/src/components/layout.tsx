import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { profile } from '../data/profile';

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true, isNavLink: true },
  { to: '/about', label: 'Profil', end: false, isNavLink: true },
  { to: '/layanan', label: 'Layanan Kepegawaian', end: false, isNavLink: true },
  { to: '/articles', label: 'Pengumuman', end: false, isNavLink: true },
  { to: '/regulasi', label: 'Regulasi', end: false, isNavLink: true },
  { to: 'https://ppid.sukabumikota.go.id/', label: 'PPID', end: false, isNavLink: false },
] as const;

export function Layout() {
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState<'ID' | 'EN'>('ID');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!sidebarOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    }

    const mq = window.matchMedia('(min-width: 769px)');
    function handleResize(e: MediaQueryListEvent) {
      if (e.matches) {
        setSidebarOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    mq.addEventListener('change', handleResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      mq.removeEventListener('change', handleResize);
    };
  }, [sidebarOpen]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setSidebarOpen(false);
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/articles?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/articles');
    }
  }

  return (
    <div className="site-shell">
      {/* Top Utility Bar */}
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-left">
            <span className="topbar-org">BKPSDM KOTA SUKABUMI</span>
            <span className="topbar-contact">
              <span>{profile.phone}</span>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </span>
          </div>

          <div className="topbar-right">
            <span className="topbar-hours">07:30-16:00</span>
            <button
              type="button"
              className="topbar-lang"
              onClick={() => setLang((prev) => (prev === 'ID' ? 'EN' : 'ID'))}
              title="Ganti Bahasa"
            >
              Bahasa ({lang})
            </button>
            <form className="topbar-search" onSubmit={handleSearch} role="search">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari berita..."
                aria-label="Cari berita"
              />
              <button type="submit" aria-label="Cari">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="site-brand" onClick={() => setSidebarOpen(false)}>
            <div className="brand-text">
              <span className="brand-name">BKPSDM</span>
              <span className="brand-subtitle">
                Badan Kepegawaian dan Pengembangan Sumber Daya Manusia
              </span>
            </div>
          </Link>

          <nav className="site-nav" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) =>
              item.isNavLink ? (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className="nav-link"
                  end={item.end}
                >
                  {item.label}
                </NavLink>
              ) : (
                <Link key={item.label} to={item.to} className="nav-link">
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <button
            type="button"
            className="nav-toggle"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-expanded={sidebarOpen}
            aria-controls="mobile-sidebar"
            aria-label={sidebarOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {sidebarOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Overlay & Drawer */}
      <div
        className={`mobile-sidebar-backdrop${sidebarOpen ? ' is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="mobile-sidebar"
        className={`mobile-sidebar${sidebarOpen ? ' is-open' : ''}`}
        aria-label="Menu navigasi mobile"
        aria-hidden={!sidebarOpen}
      >
        <div className="mobile-sidebar-header">
          <span className="mobile-sidebar-title">Menu Navigasi</span>
          <button
            type="button"
            className="mobile-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu navigasi"
            tabIndex={sidebarOpen ? 0 : -1}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="mobile-sidebar-nav" aria-label="Navigasi utama mobile">
          {NAV_LINKS.map((item) =>
            item.isNavLink ? (
              <NavLink
                key={item.label}
                to={item.to}
                className="mobile-nav-link"
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                tabIndex={sidebarOpen ? 0 : -1}
              >
                {item.label}
              </NavLink>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className="mobile-nav-link"
                onClick={() => setSidebarOpen(false)}
                tabIndex={sidebarOpen ? 0 : -1}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>
      </aside>

      <main className="site-main">
        <Outlet />
      </main>

      {/* Navy Footer */}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col">
            <h3 className="footer-brand">BKPSDM</h3>
            <p className="footer-desc">
              Badan Kepegawaian dan Pengembangan Sumber Daya Manusia Kota Sukabumi
            </p>
            <ul className="footer-contact-list">
              <li>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{profile.phone}</span>
              </li>
              <li>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
            </ul>
          </div>

          <div className="footer-col footer-map-col">
            <a
              href="https://maps.google.com/?q=BKPSDM+Kota+Sukabumi"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-map-card"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>Peta Lokasi BKPSDM</span>
              <small>Jl. R. Syamsudin, S.H. No. 15, Sukabumi</small>
            </a>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Tautan Layanan</h4>
            <ul className="footer-links">
              <li><a href="/#layanan">Mutasi</a></li>
              <li><a href="/#layanan">Layanan Kepegawaian</a></li>
              <li><a href="/#layanan">Diklat</a></li>
              <li><a href="/#layanan">Cuti</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Informasi Publik</h4>
            <ul className="footer-links">
              <li><Link to="/about">SOP</Link></li>
              <li><Link to="/about">PPID</Link></li>
              <li>
                <a href={profile.dataset} target="_blank" rel="noopener noreferrer">
                  Unduhan Formulir
                </a>
              </li>
              <li><a href="/#statistik">Statistik</a></li>
            </ul>
          </div>
        </div>

        <div className="container footer-bottom">
          © {new Date().getFullYear()} BKPSDM - Hak Cipta Dilindungi
        </div>
      </footer>
    </div>
  );
}
