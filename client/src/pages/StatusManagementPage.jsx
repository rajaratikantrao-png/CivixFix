import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { COMPLAINT_STATUSES } from '../constants/issueOptions';
import ComplaintFilters from '../components/ComplaintFilters';
import { StatusBadge } from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function StatusManagementPage() {
  const { showSuccess, showError } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/complaints', { params });
      const loaded = data.complaints || [];
      setComplaints(loaded);

      const nextDrafts = {};
      loaded.forEach((item) => {
        nextDrafts[item._id] = {
          status: item.status,
          adminNotes: item.adminNotes || '',
        };
      });
      setDrafts(nextDrafts);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load complaints.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, category, search]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const handleDraftChange = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const handleSaveRow = async (id) => {
    const draft = drafts[id];
    if (!draft) return;

    setSavingId(id);
    setError('');

    try {
      const { data } = await api.patch(`/complaints/${id}/status`, draft);
      setComplaints((prev) =>
        prev.map((item) => (item._id === id ? data.complaint : item))
      );
      showSuccess(
        `Updated ${data.complaint.trackingId} to ${data.complaint.status}.`
      );
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to update complaint.');
      setError(msg);
      showError(msg);
    } finally {
      setSavingId('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Status Management</h1>
          <p className="page-subtitle">
            Update complaint resolution stages and record official municipal
            remarks.
          </p>
        </div>
        <button
          type="button"
          onClick={loadComplaints}
          className="btn btn-secondary btn-sm"
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <ComplaintFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        status={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading status queue..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon="🛠️"
          title="No complaints in this view"
          message="Adjust your filters to manage other municipal complaints."
        />
      ) : (
        <div className="card">
          <div className="table-wrapper desktop-table-view">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Category &amp; Location</th>
                  <th>Current Status</th>
                  <th>New Status</th>
                  <th>Official Remarks</th>
                  <th>Save</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => {
                  const draft = drafts[complaint._id] || {
                    status: complaint.status,
                    adminNotes: complaint.adminNotes || '',
                  };

                  return (
                    <tr key={complaint._id}>
                      <td>
                        <div style={{ marginBottom: '0.25rem' }}>
                          <span className="tracking-pill">
                            {complaint.trackingId}
                          </span>
                        </div>
                        <Link
                          to={`/admin/complaints/${complaint._id}`}
                          className="complaint-title-link"
                          style={{ fontSize: '0.92rem' }}
                        >
                          {complaint.title}
                        </Link>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          By {complaint.citizenId?.name || 'Citizen'}
                        </div>
                      </td>
                      <td>
                        <div>{complaint.category}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {complaint.location}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td>
                        <select
                          value={draft.status}
                          aria-label={`New status for ${complaint.trackingId}`}
                          onChange={(e) =>
                            handleDraftChange(
                              complaint._id,
                              'status',
                              e.target.value
                            )
                          }
                        >
                          {COMPLAINT_STATUSES.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          value={draft.adminNotes}
                          placeholder="Add remarks..."
                          aria-label={`Admin notes for ${complaint.trackingId}`}
                          onChange={(e) =>
                            handleDraftChange(
                              complaint._id,
                              'adminNotes',
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={savingId === complaint._id}
                          onClick={() => handleSaveRow(complaint._id)}
                        >
                          {savingId === complaint._id ? (
                            <>
                              <LoadingSpinner inline /> Saving
                            </>
                          ) : (
                            'Save'
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mobile-cards-view">
            {complaints.map((complaint) => {
              const draft = drafts[complaint._id] || {
                status: complaint.status,
                adminNotes: complaint.adminNotes || '',
              };

              return (
                <article key={complaint._id} className="mobile-record-card">
                  <div className="mobile-record-top">
                    <span className="tracking-pill">
                      {complaint.trackingId}
                    </span>
                    <StatusBadge status={complaint.status} />
                  </div>
                  <Link
                    to={`/admin/complaints/${complaint._id}`}
                    className="complaint-title-link"
                  >
                    {complaint.title}
                  </Link>
                  <div className="mobile-record-meta">
                    <span className="badge badge-blue">
                      {complaint.category}
                    </span>
                    <span>{complaint.location}</span>
                    <span>By {complaint.citizenId?.name || 'Citizen'}</span>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor={`mobile-status-${complaint._id}`}>
                      New Status
                    </label>
                    <select
                      id={`mobile-status-${complaint._id}`}
                      value={draft.status}
                      onChange={(e) =>
                        handleDraftChange(
                          complaint._id,
                          'status',
                          e.target.value
                        )
                      }
                    >
                      {COMPLAINT_STATUSES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor={`mobile-notes-${complaint._id}`}>
                      Official Remarks
                    </label>
                    <input
                      id={`mobile-notes-${complaint._id}`}
                      type="text"
                      value={draft.adminNotes}
                      placeholder="Add remarks..."
                      onChange={(e) =>
                        handleDraftChange(
                          complaint._id,
                          'adminNotes',
                          e.target.value
                        )
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    disabled={savingId === complaint._id}
                    onClick={() => handleSaveRow(complaint._id)}
                  >
                    {savingId === complaint._id ? (
                      <>
                        <LoadingSpinner inline /> Saving Update...
                      </>
                    ) : (
                      'Save Status Update'
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
