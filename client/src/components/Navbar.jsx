import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="public-header">
      <div className="container public-header-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">CF</span>
          <span>CivixFix</span>
          <span className="brand-sub">Municipal Portal</span>
        </Link>

        <nav className="public-nav-desktop" aria-label="Main navigation">
          <NavLink to="/" end className="btn btn-ghost btn-sm">
            Home
          </NavLink>
          <Link to="/#public-complaints" className="btn btn-ghost btn-sm">
            Complaints
          </Link>
          <Link to="/#track-complaint" className="btn btn-ghost btn-sm">
            Track ID
          </Link>
          <NavLink to="/login" className="btn btn-secondary btn-sm">
            Login
          </NavLink>
          <NavLink to="/register" className="btn btn-primary btn-sm">
            Get Started
          </NavLink>
        </nav>

        <button
          type="button"
          className="public-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="public-mobile-menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      <div
        id="public-mobile-menu"
        className={`public-mobile-drawer ${menuOpen ? 'open' : ''}`}
      >
        <div className="container public-mobile-links">
          <NavLink
            to="/"
            end
            className="public-mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            Home
          </NavLink>
          <Link
            to="/#public-complaints"
            className="public-mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            Recent Public Complaints
          </Link>
          <Link
            to="/#track-complaint"
            className="public-mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            Track Complaint
          </Link>
          <div className="public-mobile-actions">
            <NavLink
              to="/login"
              className="btn btn-secondary btn-block"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </NavLink>
            <NavLink
              to="/register"
              className="btn btn-primary btn-block"
              onClick={() => setMenuOpen(false)}
            >
              Get Started
            </NavLink>
          </div>
        </div>
      </div>
    </header>
  );
}
