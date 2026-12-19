import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { COMPLAINT_CATEGORIES } from '../constants/issueOptions';
import StatCard from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AdminDashboardPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/complaints');
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const stats = useMemo(() => {
    const summary = {
      total: complaints.length,
      Pending: 0,
      'In Progress': 0,
      Resolved: 0,
      Rejected: 0,
    };
    complaints.forEach((item) => {
      if (summary[item.status] !== undefined) {
        summary[item.status] += 1;
      }
    });
    return summary;
  }, [complaints]);

  const categoryBreakdown = useMemo(() => {
    const counts = {};
    COMPLAINT_CATEGORIES.forEach((cat) => {
      counts[cat] = 0;
    });
    complaints.forEach((item) => {
      if (counts[item.category] !== undefined) {
        counts[item.category] += 1;
      }
    });

    const total = complaints.length || 1;
    return COMPLAINT_CATEGORIES.map((category) => ({
      category,
      count: counts[category],
      percent: Math.round((counts[category] / total) * 100),
    }));
  }, [complaints]);

  const recentComplaints = complaints.slice(0, 6);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Municipal Admin Dashboard</h1>
          <p className="page-subtitle">
            Real-time overview of citizen complaints across all categories.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={loadOverview}
            className="btn btn-secondary btn-sm"
            disabled={loading}
          >
            Refresh
          </button>
          <Link to="/admin/status-management" className="btn btn-primary btn-sm">
            Manage Statuses
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Complaints" value={stats.total} />
        <StatCard
          label="Pending"
          value={stats.Pending}
          variant="warning"
          helper="Needs initial review"
        />
        <StatCard
          label="In Progress"
          value={stats['In Progress']}
          variant="info"
          helper="Active municipal work"
        />
        <StatCard
          label="Resolved"
          value={stats.Resolved}
          variant="success"
          helper="Closed successfully"
        />
        <StatCard label="Rejected" value={stats.Rejected} variant="danger" />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading municipal overview..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon="📊"
          title="No complaints in the system yet"
          message="Complaints submitted by citizens will appear here in real time."
        />
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card">
            <div className="card-header-row">
              <h2 className="section-title">Recent Submissions</h2>
              <Link
                to="/admin/complaints"
                style={{
                  fontSize: '0.86rem',
                  color: 'var(--blue-700)',
                  fontWeight: 600,
                }}
              >
                All Complaints →
              </Link>
            </div>

            <div className="table-wrapper desktop-table-view">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Complaint</th>
                    <th>Citizen</th>
                    <th>Status</th>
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
                          to={`/admin/complaints/${item._id}`}
                          className="complaint-title-link"
                          style={{ fontSize: '0.9rem' }}
                        >
                          {item.title}
                        </Link>
                        <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                          {item.category} • {item.location}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {item.citizenId?.name || 'Citizen'}
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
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
                    to={`/admin/complaints/${item._id}`}
                    className="complaint-title-link"
                  >
                    {item.title}
                  </Link>
                  <div className="mobile-record-meta">
                    <span className="badge badge-blue">{item.category}</span>
                    <span>{item.location}</span>
                    <span>By {item.citizenId?.name || 'Citizen'}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-header-row">
              <h2 className="section-title">Complaints by Category</h2>
              <span className="badge badge-blue">{complaints.length} Total</span>
            </div>

            <div className="breakdown-list">
              {categoryBreakdown.map((row) => (
                <div key={row.category} className="breakdown-row">
                  <div className="breakdown-label-row">
                    <span>{row.category}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {row.count} ({row.percent}%)
                    </span>
                  </div>
                  <div className="breakdown-track">
                    <div
                      className="breakdown-fill"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
