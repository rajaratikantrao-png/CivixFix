import { useCallback, useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../services/api';
import ComplaintFilters from './ComplaintFilters';
import { StatusBadge } from './StatusBadge';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

export default function PublicComplaintsSection({
  categoryFilter,
  onCategoryFilterChange,
  onTrackSelect,
}) {
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, status]);

  const loadPublicComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 6 };
      if (search.trim()) params.search = search.trim();
      if (categoryFilter && categoryFilter !== 'All') {
        params.category = categoryFilter;
      }
      if (status !== 'All') params.status = status;

      const { data } = await api.get('/complaints/public/recent', { params });
      setComplaints(data.complaints || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to load public complaint list.')
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, status]);

  useEffect(() => {
    loadPublicComplaints();
  }, [loadPublicComplaints]);

  const hasActiveFilters =
    Boolean(search.trim()) || categoryFilter !== 'All' || status !== 'All';

  const handleClearFilters = () => {
    setSearch('');
    setStatus('All');
    onCategoryFilterChange('All');
    setPage(1);
  };

  return (
    <section id="public-complaints" className="dashboard-section">
      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <div>
          <h2 className="section-title-lg">Recent Public Complaints</h2>
          <p className="page-subtitle">
            Publicly visible municipal issue log (citizen personal details are
            kept private).
          </p>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        )}
      </div>

      <ComplaintFilters
        search={search}
        onSearchChange={setSearch}
        category={categoryFilter}
        onCategoryChange={onCategoryFilterChange}
        status={status}
        onStatusChange={setStatus}
        searchPlaceholder="Search by complaint title or tracking ID..."
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading recent public complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No public complaints found"
          message={
            hasActiveFilters
              ? 'No complaints match your current search or filter criteria.'
              : 'No municipal complaints have been submitted yet.'
          }
        />
      ) : (
        <div className="card">
          <div className="table-wrapper desktop-table-view">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Complaint Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Date Submitted</th>
                  <th>Track</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => (
                  <tr key={item.trackingId}>
                    <td>
                      <span className="tracking-pill">{item.trackingId}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{item.title}</td>
                    <td>
                      <span className="badge badge-blue">{item.category}</span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {item.location}
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onTrackSelect(item.trackingId)}
                      >
                        View Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-cards-view">
            {complaints.map((item) => (
              <article key={item.trackingId} className="mobile-record-card">
                <div className="mobile-record-top">
                  <span className="tracking-pill">{item.trackingId}</span>
                  <StatusBadge status={item.status} />
                </div>
                <div className="mobile-record-title">{item.title}</div>
                <div className="mobile-record-meta">
                  <span className="badge badge-blue">{item.category}</span>
                  <span>{item.location}</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={() => onTrackSelect(item.trackingId)}
                >
                  View Status
                </button>
              </article>
            ))}
          </div>

          <div className="pagination-bar">
            <span className="pagination-info">
              Page {page} of {totalPages} • {total} total complaint
              {total === 1 ? '' : 's'}
            </span>
            <div className="pagination-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
