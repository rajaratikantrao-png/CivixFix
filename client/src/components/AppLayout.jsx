import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from './Navbar';
import Footer from './Footer';

function getPageTitle(pathname) {
  if (pathname === '/') return 'Overview';
  if (pathname === '/dashboard') return 'Citizen Dashboard';
  if (pathname === '/submit-complaint' || pathname === '/report') {
    return 'Submit Complaint';
  }
  if (pathname === '/my-complaints' || pathname === '/my-issues') {
    return 'My Complaints';
  }
  if (pathname === '/track') return 'Track Complaint';
  if (pathname === '/admin') return 'Admin Dashboard';
  if (pathname === '/admin/complaints') return 'All Complaints';
  if (pathname === '/admin/status-management') return 'Status Management';
  if (
    pathname.startsWith('/complaints/') ||
    pathname.startsWith('/admin/complaints/') ||
    pathname.startsWith('/issues/')
  ) {
    return 'Complaint Details & Timeline';
  }
  return 'CivixFix';
}

function getInitials(name) {
  if (!name) return 'U';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function AppLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { showInfo } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeDrawer = () => setMobileOpen(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    closeDrawer();
    logout();
    showInfo('You have been logged out.');
    navigate('/login');
  };

  if (!isAuthenticated) {
    return (
      <div className="public-shell">
        <Navbar />
        <main className="container public-main">
          <Outlet />
        </main>
        <Footer />
      </div>
    );
  }

  const isAdmin = user?.role === 'admin';

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Admin Dashboard', icon: '📊', end: true },
        { to: '/admin/complaints', label: 'All Complaints', icon: '📁' },
        {
          to: '/admin/status-management',
          label: 'Status Management',
          icon: '🛠️',
        },
        { to: '/track', label: 'Track by ID', icon: '🔎' },
        { to: '/', label: 'Home', icon: '🏠', end: true },
      ]
    : [
        { to: '/dashboard', label: 'Citizen Dashboard', icon: '📊', end: true },
        { to: '/submit-complaint', label: 'Submit Complaint', icon: '➕' },
        { to: '/my-complaints', label: 'My Complaints', icon: '📋' },
        { to: '/track', label: 'Track & Timeline', icon: '🔎' },
        { to: '/', label: 'Home', icon: '🏠', end: true },
      ];

  return (
    <div className="saas-layout">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="brand" onClick={closeDrawer}>
            <span className="brand-mark">CF</span>
            <span>CivixFix</span>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={closeDrawer}
            aria-label="Close navigation menu"
          >
            ×
          </button>
        </div>

        <div className="sidebar-section-label">
          {isAdmin ? 'Municipal Admin' : 'Citizen Portal'}
        </div>

        <nav className="sidebar-nav" aria-label="Primary sidebar navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={Boolean(item.end)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={closeDrawer}
            >
              <span className="sidebar-link-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-secondary btn-sm btn-block"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="saas-main-wrap">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              ☰
            </button>
            <div className="topbar-title">
              {getPageTitle(location.pathname)}
            </div>
          </div>

          <div className="topbar-actions">
            {!isAdmin && (
              <Link
                to="/submit-complaint"
                className="btn btn-primary btn-sm topbar-submit-btn"
              >
                + Submit Complaint
              </Link>
            )}
            <span className="badge badge-blue topbar-role-badge">
              {isAdmin ? 'Admin' : 'Citizen'}
            </span>
          </div>
        </header>

        <main className="saas-content">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}
