import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAuthenticated, user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-col">
          <Link to="/" className="brand" style={{ marginBottom: '0.5rem' }}>
            <span className="brand-mark">CF</span>
            <span>CivixFix</span>
          </Link>
          <p className="footer-desc">
            Smart Public Complaint &amp; Municipal Issue Tracking System for
            transparent civic resolution and real-time public analytics.
          </p>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Navigation</h4>
          <ul className="footer-links">
            <li>
              <Link to="/">Public Dashboard</Link>
            </li>
            <li>
              <Link to="/#track-complaint">Track Complaint</Link>
            </li>
            <li>
              <Link to="/#public-complaints">Recent Public Complaints</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">
            {isAuthenticated
              ? isAdmin
                ? 'Admin Workspace'
                : 'Citizen Portal'
              : 'Account Access'}
          </h4>
          <ul className="footer-links">
            {isAuthenticated ? (
              isAdmin ? (
                <>
                  <li>
                    <Link to="/admin">Admin Dashboard</Link>
                  </li>
                  <li>
                    <Link to="/admin/complaints">All Complaints</Link>
                  </li>
                  <li>
                    <Link to="/admin/status-management">
                      Status Management
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/dashboard">Citizen Dashboard</Link>
                  </li>
                  <li>
                    <Link to="/submit-complaint">Submit Complaint</Link>
                  </li>
                  <li>
                    <Link to="/my-complaints">My Complaints</Link>
                  </li>
                </>
              )
            ) : (
              <>
                <li>
                  <Link to="/login">Login</Link>
                </li>
                <li>
                  <Link to="/register">Get Started</Link>
                </li>
                <li>
                  <Link to="/track">Track by ID</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} CivixFix Municipal Issue Tracker
        </span>
        <span>Built for transparent civic complaint resolution</span>
      </div>
    </footer>
  );
}
