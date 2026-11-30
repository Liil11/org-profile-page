import { NavLink, Outlet } from 'react-router-dom';

const fallbackImg = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0VW36imPBYxG_Lh5Yi9IQJo1UAKpw-TH7vLyK_F4INQ&s=10';

export function Layout() {
  return (
    <>
      <header className="site-header">
        <link rel="icon" href="../../public/favicon.svg"></link>
        <div className="container header-inner">
          {/* Logo area */}
          <div className="site-brand">
            <img className="brand-logo" src={fallbackImg} alt="" />
            <span className="brand-name">BKPSDM</span>
          </div>

          {/* Center Nav */}
          <nav className="site-nav">
            <NavLink to="/" className="nav-link" end>Home</NavLink>
            <NavLink to="/articles" className="nav-link">Artikel</NavLink>
            <NavLink to="/about" className="nav-link">Profil</NavLink>
          </nav>

          {/* Right Actions */}
          <div className="header-actions">
            <a href="mailto:bkpsdmsukabumikota@gmail.com" className="btn btn-outline header-contact">
              Hubungi Kami
            </a>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        © {new Date().getFullYear()} BKPSDM Kota Sukabumi. All rights reserved.
      </footer>
    </>
  );
}
