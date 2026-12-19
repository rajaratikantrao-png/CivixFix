import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { getDefaultRouteForRole } from '../utils/authRedirect';
import LoadingSpinner from '../components/LoadingSpinner';

export default function RegisterPage() {
  const { register, user, loading, isAuthenticated } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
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
      const registeredUser = await register({ name, email, password });
      showSuccess('Account created! Welcome to CivixFix.');
      navigate(getDefaultRouteForRole(registeredUser.role), { replace: true });
    } catch (err) {
      const message = getApiErrorMessage(err, 'Registration failed.');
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
          <h1 className="page-title">Create Citizen Account</h1>
          <p className="page-subtitle">
            Register to submit complaints and track resolution progress.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            minLength={2}
            required
          />
        </div>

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
            placeholder="Minimum 6 characters"
            minLength={6}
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
              <LoadingSpinner inline /> Creating account...
            </>
          ) : (
            'Create Account'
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
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--blue-700)', fontWeight: 600 }}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
