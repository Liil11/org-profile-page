import { NavLink, Outlet } from 'react-router-dom';

const fallbackImg = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0VW36imPBYxG_Lh5Yi9IQJo1UAKpw-TH7vLyK_F4INQ&s=10';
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
        <link rel="icon" href="../../public/favicon.svg"></link>
        <div className="container" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between' 
        }}>
          {/* Logo area */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img style={{ 
              width: 24, height: 24,
              borderRadius: '4px' 
            }}
            src={fallbackImg}/>
            <span style={{ fontWeight: 800, letterSpacing: '-0.02em' }}>BKPSDM</span>
          </div>

          {/* Center Nav */}
          <nav style={{ display: 'flex', alignItems: 'center' }}>
            <NavLink to="/" style={navStyle} end>Home</NavLink>
            <NavLink to="/articles" style={navStyle}>Artikel</NavLink>
            <NavLink to="/about" style={navStyle}>Profil</NavLink>
          </nav>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}> 
            <a href="mailto:bkpsdmsukabumikota@gmail.com" className="btn btn-outline" style={{ padding: '10px 24px' }}>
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