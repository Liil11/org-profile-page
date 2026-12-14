'use client'
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFeed } from '../hooks/useFeed';
import { formatDate, stripHtml } from '../lib/format';
import { sanitizeCssUrl, sanitizeSlug, sanitizeUrl } from '../lib/sanitize';
import { profile } from '../data/profile';
import {
  asnStats,
  Months,
  FullMonths,
  quickLinks,
  relatedLinks,
  type AsnStat,
  type QuickLinkItem,
} from '../data/landing';

export function QuickLinkIcon({ kind }: { kind: QuickLinkItem['icon'] }) {
  switch (kind) {
    case 'promotion':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </svg>
      );
    case 'training':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        </svg>
      );
    case 'pension':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 3" />
        </svg>
      );
    case 'simpeg':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case 'document':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case 'complaint':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
  }
}

function StatIcon({ kind }: { kind: AsnStat['icon'] }) {
  switch (kind) {
    case 'total':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'pns':
    case 'pppk':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case 'index':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
  }
}

function CalendarSvg() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

const HERO_SLIDE_LIMIT = 6;
const HERO_EVENT_LIMIT = 12;
const nowMonth = new Date().getMonth();
const nowDate = new Date().getDate();
const fallbackThumb = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/380`;

function pubTime(pubDate: string): number {
  const ts = Date.parse(pubDate);
  return Number.isNaN(ts) ? 0 : ts;
}

export function Home() {
  const { items, loading, error } = useFeed();
  const [activeSlide, setActiveSlide] = useState(0);
  //BANNER
  const heroSlides = items
    .filter(
      (item) => (item.categories[0] || '').trim().toUpperCase() === 'PENGUMUMAN-OFFICIAL-BKPSDM'
    )
    .sort((a, b) => pubTime(b.pubDate) - pubTime(a.pubDate))
    .slice(0, HERO_SLIDE_LIMIT);
  
  //EVENT
  const heroEvents = items
  .filter(
    (item) => (item.categories[0] || '').trim().toUpperCase() === 'EVENT-OFFICIAL-BKPSDM'
  )
  .sort((a,b) => pubTime(b.pubDate) - pubTime(a.pubDate))
  .slice(0,HERO_EVENT_LIMIT);

  const heroAgendas = heroEvents.slice(0,5);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const safeSlideIndex = heroSlides.length > 0 ? activeSlide % heroSlides.length : 0;
  const currentSlide = heroSlides[safeSlideIndex];
  const currentExcerpt = currentSlide
    ? stripHtml(currentSlide.description || currentSlide.content)
    : '';
  const safeBannerImage = sanitizeCssUrl(currentSlide?.image);
  const bannerStyle = safeBannerImage
    ? {
        backgroundImage: `linear-gradient(120deg, rgba(22, 46, 110, 0.9), rgba(29, 60, 140, 0.76)), url("${safeBannerImage}")`,
      }
    : undefined;

  const latestNews = items.slice(0, 6);
  const headOfAgency = profile.structure[0];

  return (
    <div className="landing-page">
      <div className="container">
        {/* HERO SPLIT: Banner Carousel + Scrollable Calendar Highlights */}
        <section className="hero-split" aria-label="Sorotan Utama">
          <div className="hero-banner" style={bannerStyle}>
            <div className="hero-banner-content">
              <span className="hero-banner-badge">BERITA</span>

              {loading && (
                <>
                  <h1 className="hero-banner-title">Memuat berita utama...</h1>
                  <p className="hero-banner-subtitle">
                    Mengambil berita terbaru dari portal BKPSDM Kota Sukabumi.
                  </p>
                </>
              )}

              {!loading && error && (
                <>
                  <h1 className="hero-banner-title">Gagal memuat berita utama</h1>
                  <p className="hero-banner-subtitle">{error.message}</p>
                  <Link to="/articles" className="hero-banner-cta">
                    Lihat Semua Berita →
                  </Link>
                </>
              )}

              {!loading && !error && !currentSlide && (
                <>
                  <h1 className="hero-banner-title">Belum ada berita utama</h1>
                  <p className="hero-banner-subtitle">
                    Belum ada artikel dengan kategori BERITA yang dipublikasikan.
                  </p>
                  <Link to="/articles" className="hero-banner-cta">
                    Lihat Semua Artikel →
                  </Link>
                </>
              )}

              {!loading && !error && currentSlide && (
                <>
                  <h1 className="hero-banner-title">{currentSlide.title}</h1>
                  {currentExcerpt && (
                    <p className="hero-banner-subtitle">{currentExcerpt}</p>
                  )}
                  <Link
                    to={`/articles/${sanitizeSlug(currentSlide.slug)}`}
                    className="hero-banner-cta"
                  >
                    Baca Selengkapnya →
                  </Link>
                </>
              )}
            </div>

            {heroSlides.length > 1 && (
              <div className="hero-dots" role="tablist" aria-label="Slide berita">
                {heroSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeSlideIndex}
                    aria-label={`Slide ${idx + 1}: ${slide.title}`}
                    className={`hero-dot${idx === safeSlideIndex ? ' is-active' : ''}`}
                    onClick={() => setActiveSlide(idx)}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="hero-events-box" aria-label="Agenda dan Event Mendatang">
            <div className="hero-events-scroll">
              <h2>LINIMASA</h2 >
               {loading && (
                  <div className="hero-event-row">
                    <div className="hero-event-body">
                      <h2 className="hero-event-title" >Loading Events</h2>
                    </div>
                  </div>
                )}
                {!loading && error &&(
                  <div className="hero-event-row">
                    <div className="hero-event-body">
                      <h2 className="hero-event-title">Events Error!</h2>
                      <Link to="/articles" className="hero-event-cta">Lihat Pengumuman Terbaru?</Link>
                    </div>
                  </div>
                )}
                {!loading && !error && heroEvents.length === 0 &&(
                  <div className="hero-event-row">
                    <div className="hero-event-cal">
                      <span className="hero-event-month">{Months[Number(nowMonth)]}</span>
                      <span className="hero-event-day">{nowDate}</span>
                    </div>
                    <div className="hero-event-body">
                      <h2 className="hero-event-title">Tidak Terdapat Event Untuk Saat Ini</h2>
                      <Link to="/articles" className="hero-event-cta">Lihat Pengumuman Terbaru?</Link>
                    </div>
                  </div>
                )}
                {!loading && !error && heroEvents.length > 0 &&(
                  <>
                  {heroEvents.map((ev) => (
                    <Link
                      to={`/articles/${sanitizeSlug(ev.slug)}`}
                      key={ev.id}
                      className="hero-event-row"
                    >
                      <div className="hero-event-cal" aria-hidden="true">
                        <span className="hero-event-month">{Months[Number(stripHtml(ev.content).slice(3,5))-1]}</span>
                        <span className="hero-event-day">{stripHtml(ev.content).slice(0,2)}</span>
                      </div>
                      <div className="hero-event-body">
                        <h2 className="hero-event-title">{ev.title}</h2>
                        <p className="hero-event-desc">{ev.description.slice(10)}</p>
                      </div>
                    </Link>
                  ))}  
                  </>
                )}
            </div>
          </aside>
        </section>

        {/* QUICK LINKS / LAYANAN UTAMA */}
        <section id="layanan" className="landing-section">
          <h2 className="section-heading">QUICK LINKS / LAYANAN UTAMA</h2>
          <div className="quick-links-grid">
            {quickLinks.map((item) => {
              const cardContent = (
                <>
                  <div className="quick-link-head">
                    <span className="quick-link-icon">
                      <QuickLinkIcon kind={item.icon} />
                    </span>
                    <h3 className="quick-link-title">{item.title}</h3>
                  </div>
                  <p className="quick-link-desc">{item.description}</p>
                </>
              );

              if (item.external) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="quick-link-card"
                  >
                    {cardContent}
                  </a>
                );
              }

              return (
                <Link key={item.id} to={item.href} className="quick-link-card">
                  {cardContent}
                </Link>
              );
            })}
          </div>
        </section>

        {/* MAIN SPLIT: BERITA TERKINI BKPSDM + SIDEBAR */}
        <section className="landing-section news-sidebar-split">
          <div className="news-column">
            <h2 className="section-heading">BERITA TERKINI BKPSDM</h2>

            {loading && (
              <div className="news-state-card">Memuat berita terbaru dari Ghost...</div>
            )}
            {error && (
              <div className="news-state-card news-state-card--error">
                Gagal memuat berita: {error.message}
              </div>
            )}

            {!loading && !error && latestNews.length === 0 && (
              <div className="news-state-card">Belum ada berita yang dipublikasikan.</div>
            )}

            {!loading && !error && latestNews.length > 0 && (
              <div className="news-cards-grid">
                {latestNews.map((item) => {
                  const excerpt = stripHtml(item.description || item.content);
                  const safeImage = sanitizeUrl(item.image);
                  return (
                    <Link
                      key={item.id}
                      to={`/articles/${sanitizeSlug(item.slug)}`}
                      className="news-card"
                    >
                      <div className="news-card-media">
                        <img
                          src={safeImage || fallbackThumb(item.slug || item.id)}
                          alt={item.title}
                          loading="lazy"
                        />
                      </div>
                      <div className="news-card-body">
                        <time className="news-card-date">
                          {formatDate(item.pubDate)}
                        </time>
                        <h3 className="news-card-title">{item.title}</h3>
                        <p className="news-card-excerpt">{excerpt}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="news-footer-action">
              <Link to="/articles" className="btn-navy">
                Semua Berita →
              </Link>
            </div>
          </div>

          <aside className="landing-sidebar">
            {/* SAMBUTAN KEPALA BKPSDM */}
            <div className="sidebar-card">
              <h2 className="sidebar-card-heading">SAMBUTAN KEPALA BKPSDM</h2>
              <div className="welcome-profile">
                <div className="welcome-avatar" aria-hidden="true">
                  TH
                </div>
                <div className="welcome-meta">
                  <strong className="welcome-name">{headOfAgency.name}</strong>
                  <span className="welcome-role">{headOfAgency.role}</span>
                </div>
              </div>
              <p className="welcome-text">
                Selamat datang di portal resmi Badan Kepegawaian dan Pengembangan
                Sumber Daya Manusia Kota Sukabumi. Kami berkomitmen menghadirkan
                layanan kepegawaian yang profesional, transparan, dan berorientasi
                BerAKHLAK.
              </p>
              <div className="welcome-signature" aria-hidden="true">
                Taufik Hidayah
              </div>
            </div>

            {/* AGENDA KEGIATAN */}
            <div className="sidebar-card">
              <h2 className="sidebar-card-heading">AGENDA KEGIATAN</h2>
              <ul className="agenda-list">
                {loading && (
                  <li  className="agenda-item">
                    <span className="agenda-icon" aria-hidden="true">
                      <CalendarSvg />
                    </span>
                    <div>
                      <div className="agenda-title">Memuat Agenda</div>
                    </div>
                  </li>
                )}
                {!loading && error &&(
                  <li  className="agenda-item">
                    <span className="agenda-icon" aria-hidden="true">
                      <CalendarSvg />
                    </span>
                    <div>
                      <div className="agenda-title">Tidak Dapat Memuat Agenda</div>
                      <div className="agenda-date">Coba Refresh Halaman</div>
                    </div>
                  </li>
                )}
                {!loading && !error && heroAgendas.length === 0 &&(
                  <li  className="agenda-item">
                    <span className="agenda-icon" aria-hidden="true">
                      <CalendarSvg />
                    </span>
                    <div>
                      <div className="agenda-title">Belum Ada Agenda untuk Saat Ini</div>
                      <div className="agenda-date">Nantikan Pemberitahuan Kami</div>
                    </div>
                  </li>
                )}
                {!loading && !error && heroAgendas.length > 0 &&(
                  <>
                  {heroAgendas.map((ag) => (
                  <li key={ag.id} className="agenda-item">
                    <span className="agenda-icon" aria-hidden="true">
                      <CalendarSvg />
                    </span>
                    <div>
                      <div className="agenda-title">{ag.title}</div>
                      <div className="agenda-date">{`${ag.description.slice(0,2)}
                      ${FullMonths[Number(ag.description.slice(3,5))-1]}
                      ${ag.description.slice(6,10)}`}</div>
                    </div>
                  </li>
                  ))}
                  </>
                )}

                
              </ul>
            </div>
          </aside>
        </section>

        {/* STATISTIK ASN */}
        <section id="statistik" className="landing-section">
          <h2 className="section-heading">STATISTIK ASN</h2>
          <div className="stats-grid">
            {asnStats.map((stat) => (
              <div key={stat.id} className="stat-card">
                <div className="stat-label">
                  <span className="stat-icon" aria-hidden="true">
                    <StatIcon kind={stat.icon} />
                  </span>
                  <span>{stat.label}</span>
                </div>
                <div className="stat-value">{stat.value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* TAUTAN TERKAIT */}
        <section className="landing-section landing-section--last">
          <h2 className="section-heading">TAUTAN TERKAIT</h2>
          <div className="related-grid">
            {relatedLinks.map((partner) => (
              <a
                key={partner.id}
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="related-card"
              >
                <span className="related-card-label">{partner.label}</span>
                <span className="related-card-sub">{partner.sublabel}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
