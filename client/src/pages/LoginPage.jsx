import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import {
  getDefaultRouteForRole,
  getPostAuthRedirect,
} from '../utils/authRedirect';
import LoadingSpinner from '../components/LoadingSpinner';

export default function LoginPage() {
  const { login, user, loading, isAuthenticated } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <LoadingSpinner label="Checking existing session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={getDefaultRouteForRole(user?.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login({ email, password });
      showSuccess(`Welcome back, ${loggedInUser.name}!`);
      const destination = getPostAuthRedirect(
        loggedInUser.role,
        location.state?.from?.pathname
      );
      navigate(destination, { replace: true });
    } catch (err) {
      const message = getApiErrorMessage(err, 'Login failed.');
      setError(message);
      showError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card auth-wrapper">
      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <div>
          <h1 className="page-title">Sign In to CivixFix</h1>
          <p className="page-subtitle">
            Access your citizen or municipal admin dashboard.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <LoadingSpinner inline /> Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      <p
        style={{
          marginBottom: 0,
          marginTop: '1.1rem',
          fontSize: '0.9rem',
          color: 'var(--text-secondary)',
        }}
      >
        New to CivixFix?{' '}
        <Link
          to="/register"
          style={{ color: 'var(--blue-700)', fontWeight: 600 }}
        >
          Create a citizen account
        </Link>
      </p>
    </div>
  );
}
