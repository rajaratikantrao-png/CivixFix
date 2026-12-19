import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const { showError } = useToast();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [trackingQuery, setTrackingQuery] = useState('');
  const [searchingTrack, setSearchingTrack] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/complaints/my');
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const summary = {
      total: complaints.length,
      Pending: 0,
      'In Progress': 0,
      Resolved: 0,
    };

    complaints.forEach((item) => {
      if (summary[item.status] !== undefined) {
        summary[item.status] += 1;
      }
    });

    return summary;
  }, [complaints]);

  const handleQuickTrack = async (e) => {
    e.preventDefault();
    const id = trackingQuery.trim().toUpperCase();
    if (!id) return;

    setSearchingTrack(true);
    try {
      const { data } = await api.get(
        `/complaints/track/${encodeURIComponent(id)}`
      );
      navigate(`/complaints/${data.complaint._id}`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Complaint not found.'));
    } finally {
      setSearchingTrack(false);
    }
  };

  const recentComplaints = complaints.slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name}</h1>
          <p className="page-subtitle">
            Monitor your submitted municipal complaints and resolution progress.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={loadDashboard}
            className="btn btn-secondary btn-sm"
            disabled={loading}
          >
            Refresh
          </button>
          <Link to="/submit-complaint" className="btn btn-primary btn-sm">
            + Submit Complaint
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Submitted"
          value={stats.total}
          helper="All complaints filed by you"
        />
        <StatCard
          label="Pending"
          value={stats.Pending}
          variant="warning"
          helper="Awaiting municipal review"
        />
        <StatCard
          label="In Progress"
          value={stats['In Progress']}
          variant="info"
          helper="Currently being addressed"
        />
        <StatCard
          label="Resolved"
          value={stats.Resolved}
          variant="success"
          helper="Completed and closed"
        />
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="card-header-row" style={{ marginBottom: '0.65rem' }}>
          <h2 className="section-title">Quick Tracking ID Lookup</h2>
          <Link
            to="/track"
            style={{ fontSize: '0.85rem', color: 'var(--blue-700)', fontWeight: 600 }}
          >
            Open Full Tracker →
          </Link>
        </div>
        <form onSubmit={handleQuickTrack} className="track-search-row">
          <input
            type="text"
            value={trackingQuery}
            onChange={(e) => setTrackingQuery(e.target.value)}
            placeholder="Enter tracking ID (e.g. CFX-2026-0001)"
            aria-label="Quick tracking ID lookup"
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={searchingTrack}
          >
            {searchingTrack ? (
              <>
                <LoadingSpinner inline /> Finding...
              </>
            ) : (
              'Track Status'
            )}
          </button>
        </form>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading your recent complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon="📝"
          title="No complaints submitted yet"
          message="Submit your first municipal complaint to receive a tracking ID and real-time status timeline."
          actionLabel="Submit First Complaint"
          actionTo="/submit-complaint"
        />
      ) : (
        <section className="card">
          <div className="card-header-row">
            <h2 className="section-title">Recent Complaints</h2>
            <Link
              to="/my-complaints"
              style={{
                fontSize: '0.86rem',
                color: 'var(--blue-700)',
                fontWeight: 600,
              }}
            >
              View All ({complaints.length}) →
            </Link>
          </div>

          <div className="table-wrapper desktop-table-view">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {recentComplaints.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <span className="tracking-pill">{item.trackingId}</span>
                    </td>
                    <td>
                      <Link
                        to={`/complaints/${item._id}`}
                        className="complaint-title-link"
                        style={{ fontSize: '0.92rem' }}
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td>{item.category}</td>
                    <td>{item.location}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-cards-view">
            {recentComplaints.map((item) => (
              <article key={item._id} className="mobile-record-card">
                <div className="mobile-record-top">
                  <span className="tracking-pill">{item.trackingId}</span>
                  <StatusBadge status={item.status} />
                </div>
                <Link
                  to={`/complaints/${item._id}`}
                  className="complaint-title-link"
                >
                  {item.title}
                </Link>
                <div className="mobile-record-meta">
                  <span className="badge badge-blue">{item.category}</span>
                  <span>{item.location}</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
