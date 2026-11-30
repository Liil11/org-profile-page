import { NavLink, Outlet } from 'react-router-dom';

const navStyle = ({ isActive }: { isActive: boolean }): React.CSSProperties => ({
  fontSize: '0.8rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  margin: '0 16px',
  opacity: isActive ? 1 : 0.6,
  transition: 'opacity 0.2s',
});

export function Layout() {
  return (
    <>
      <header style={{ 
        padding: '24px 0', 
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-color)'
      }}>
        <div className="container" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between' 
        }}>
          {/* Logo area */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: 24, height: 24, 
              background: 'var(--blue-grad)', 
              borderRadius: '4px' 
            }} />
            <span style={{ fontWeight: 800, letterSpacing: '-0.02em' }}>BKPSDM</span>
          </div>

          {/* Center Nav */}
          <nav style={{ display: 'flex', alignItems: 'center' }}>
            <NavLink to="/" style={navStyle} end>Home</NavLink>
            <NavLink to="/articles" style={navStyle}>Berita</NavLink>
            <NavLink to="/about" style={navStyle}>Profil</NavLink>
          </nav>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ cursor: 'pointer', opacity: 0.6 }}>🔍</span>
            <a href="mailto:bkpsdm@sukabumikota.go.id" className="btn btn-outline" style={{ padding: '10px 24px' }}>
              Hubungi Kami
            </a>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer style={{ 
        textAlign: 'center', 
        padding: '40px 0', 
        borderTop: '1px solid var(--border-color)',
        marginTop: '60px',
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        © {new Date().getFullYear()} BKPSDM Kota Sukabumi. All rights reserved.
      </footer>
    </>
  );
}