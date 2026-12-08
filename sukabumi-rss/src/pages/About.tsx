import { profile } from '../data/profile';

const initials = (name: string) =>
  name
    .split(' ')
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

const externalIcon = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

export function About() {
  return (
    <div className="container about-page">
      {/* HERO */}
      <section className="about-hero">
        <p className="about-eyebrow">{profile.tagline}</p>
        <h1 className="about-title">
          Tentang <span className="about-title-accent">{profile.name}</span>
        </h1>
        <p className="about-lead">{profile.description}</p>

        <div className="about-actions">
          <a
            href={profile.dataset}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            style={{ gap: '10px' }}
          >
            Buka Dataset
            {externalIcon}
          </a>
          <a href={`mailto:${profile.email}`} className="btn btn-outline">
            Hubungi Kami
          </a>
        </div>
      </section>

      {/* VISI & MISI */}
      <section className="about-section">
        <div className="about-split">
          <div className="about-card">
            <span className="about-card-label">Visi</span>
            <p className="about-vision">{profile.vision}</p>
          </div>

          <div>
            <span className="about-card-label">Misi</span>
            <ol className="mission-list">
              {profile.missions.map((mission, index) => (
                <li key={mission} className="mission-item">
                  <span className="mission-num">{String(index + 1).padStart(2, '0')}</span>
                  <p>{mission}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* STRUKTUR */}
      <section className="about-section">
        <h2>Struktur Organisasi</h2>
        <div className="org-grid">
          {profile.structure.map((person) => (
            <a key={person.name} className="org-card" href={`articles?q=${person.nickname}`} >
              <span className="org-avatar">{initials(person.name)}</span>
              <div>
                <p className="org-role">{person.role}</p>
                <p className="org-name">{person.name}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* KONTAK */}
      <section className="about-section">
        <h2>Kontak</h2>
        <div className="contact-grid">
          <div className="contact-card">
            <span className="contact-label">Alamat</span>
            <p className="contact-value">{profile.address}</p>
          </div>
          <div className="contact-card">
            <span className="contact-label">Telepon</span>
            <p className="contact-value">
              <a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}>{profile.phone}</a>
            </p>
          </div>
          <div className="contact-card">
            <span className="contact-label">Email</span>
            <p className="contact-value">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </div>
          <div className="contact-card">
            <span className="contact-label">SUKASAI KEPEGAWAIAN</span>
            <p className="contact-value">
              <a href={profile.website} target="_blank" rel="noopener noreferrer">
                {profile.website.replace(/^https?:\/\//, '')}
              </a>
            </p>
          </div>
          <div className="contact-card">
            <span className="contact-label">SUKASAI AI</span>
            <p className="contact-value">
              <a href={profile.AI} target="_blank" rel="noopener noreferrer">
                {profile.AI.replace(/^https?:\/\//, '')}
              </a>
            </p>
          </div>
          <div className="contact-card">
            <span className="contact-label">Jam Layanan</span>
            <p className="contact-value">{profile.hours}</p>
          </div>
        </div>
      </section>

      {/* DATASET CTA */}
      <section className="about-section about-section--last">
        <div className="dataset-card">
          <div>
            <p className="dataset-eyebrow">Open Data Kota Sukabumi</p>
            <h2>Jelajahi Dataset Kami</h2>
            <p>
              Data kepegawaian dan pengembangan SDM aparatur tersedia untuk diakses
              publik melalui portal Open Data Kota Sukabumi.
            </p>
          </div>
          <a
            href={profile.dataset}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-light"
            style={{ gap: '10px' }}
          >
            Kunjungi Dataset
            {externalIcon}
          </a>
        </div>
      </section>
    </div>
  );
}
