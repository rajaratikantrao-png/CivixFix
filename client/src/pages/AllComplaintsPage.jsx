import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage, getAssetUrl } from '../services/api';
import ComplaintFilters from '../components/ComplaintFilters';
import { StatusBadge } from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AllComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (status !== 'All') params.status = status;
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/complaints', { params });
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load complaints.'));
    } finally {
      setLoading(false);
    }
  }, [status, category, search]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">All Citizen Complaints</h1>
          <p className="page-subtitle">
            Search and filter every municipal complaint across the platform.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={loadComplaints}
            className="btn btn-secondary btn-sm"
            disabled={loading}
          >
            Refresh
          </button>
          <Link to="/admin/status-management" className="btn btn-primary btn-sm">
            Status Management
          </Link>
        </div>
      </div>

      <ComplaintFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        status={status}
        onStatusChange={setStatus}
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading all complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon="📁"
          title="No complaints match your filters"
          message="Try clearing your search or selecting a different category/status."
        />
      ) : (
        <div className="card">
          <div className="table-wrapper desktop-table-view">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Title &amp; Location</th>
                  <th>Citizen</th>
                  <th>Category</th>
                  <th>Photo</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <span className="tracking-pill">{item.trackingId}</span>
                    </td>
                    <td>
                      <Link
                        to={`/admin/complaints/${item._id}`}
                        className="complaint-title-link"
                        style={{ fontSize: '0.92rem' }}
                      >
                        {item.title}
                      </Link>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {item.location}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>
                        {item.citizenId?.name || 'Citizen'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {item.citizenId?.email}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-blue">{item.category}</span>
                    </td>
                    <td>
                      {item.image ? (
                        <a
                          href={getAssetUrl(item.image)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary btn-sm"
                        >
                          View
                        </a>
                      ) : (
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          None
                        </span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Link
                        to={`/admin/complaints/${item._id}`}
                        className="btn btn-primary btn-sm"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-cards-view">
            {complaints.map((item) => (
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
                  <span>
                    By {item.citizenId?.name || 'Citizen'}
                    {item.citizenId?.email ? ` (${item.citizenId.email})` : ''}
                  </span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="mobile-record-actions">
                  {item.image && (
                    <a
                      href={getAssetUrl(item.image)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                    >
                      View Photo
                    </a>
                  )}
                  <Link
                    to={`/admin/complaints/${item._id}`}
                    className="btn btn-primary"
                  >
                    Open Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
