import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getApiErrorMessage, getAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { COMPLAINT_STATUSES } from '../constants/issueOptions';
import { StatusBadge } from '../components/StatusBadge';
import TrackingTimeline from '../components/TrackingTimeline';
import LoadingSpinner from '../components/LoadingSpinner';
import { getDefaultRouteForRole } from '../utils/authRedirect';

export default function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusInput, setStatusInput] = useState('Pending');
  const [notesInput, setNotesInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchComplaint = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/complaints/${id}`);
        setComplaint(data.complaint);
        setStatusInput(data.complaint.status);
        setNotesInput(data.complaint.adminNotes || '');
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load complaint details.'));
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const { data } = await api.patch(`/complaints/${id}/status`, {
        status: statusInput,
        adminNotes: notesInput,
      });
      setComplaint(data.complaint);
      showSuccess(
        `Status updated to ${data.complaint.status} for ${data.complaint.trackingId}.`
      );
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to update complaint status.');
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) {
      return;
    }

    setDeleting(true);
    try {
      await api.delete(`/complaints/${id}`);
      showSuccess('Complaint deleted successfully.');
      navigate(
        user?.role === 'admin' ? '/admin/complaints' : '/my-complaints'
      );
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to delete complaint.');
      setError(msg);
      showError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const backRoute =
    user?.role === 'admin'
      ? '/admin/complaints'
      : getDefaultRouteForRole(user?.role);

  if (loading) {
    return <LoadingSpinner label="Loading complaint details..." />;
  }

  if (error && !complaint) {
    return (
      <div>
        <div className="alert alert-error">{error}</div>
        <Link to={backRoute} className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const isAdmin = user?.role === 'admin';
  const ownerId = complaint.citizenId?._id || complaint.citizenId;
  const isOwner = Boolean(user && ownerId === user.id);
  const canDelete = isAdmin || (isOwner && complaint.status === 'Pending');

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <Link to={backRoute} className="btn btn-secondary btn-sm">
          ← Back
        </Link>
        {canDelete && (
          <button
            type="button"
            onClick={handleDelete}
            className="btn btn-danger btn-sm"
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete Complaint'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <article className="card">
          <div className="complaint-card-top" style={{ marginBottom: '0.75rem' }}>
            <div>
              <div style={{ marginBottom: '0.4rem' }}>
                <span className="tracking-pill">{complaint.trackingId}</span>
              </div>
              <h1 className="page-title" style={{ fontSize: '1.35rem' }}>
                {complaint.title}
              </h1>
            </div>
            <StatusBadge status={complaint.status} />
          </div>

          <div className="complaint-meta" style={{ marginBottom: '1rem' }}>
            <span>
              <strong>Category:</strong> {complaint.category}
            </span>
            <span>
              <strong>Location:</strong> {complaint.location}
            </span>
            <span>
              <strong>Citizen:</strong> {complaint.citizenId?.name || 'Citizen'}
            </span>
            {complaint.citizenId?.email && (
              <span>
                <strong>Email:</strong> {complaint.citizenId.email}
              </span>
            )}
            <span>
              <strong>Submitted:</strong>{' '}
              {new Date(complaint.createdAt).toLocaleString()}
            </span>
            <span>
              <strong>Last Updated:</strong>{' '}
              {new Date(complaint.updatedAt).toLocaleString()}
            </span>
          </div>

          {complaint.image && (
            <img
              src={getAssetUrl(complaint.image)}
              alt={complaint.title}
              className="complaint-image"
            />
          )}

          <p
            style={{
              whiteSpace: 'pre-line',
              marginBottom: complaint.adminNotes ? '1rem' : 0,
              color: 'var(--text-secondary)',
            }}
          >
            {complaint.description}
          </p>

          {complaint.adminNotes && (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              <strong>Municipal Remarks:</strong> {complaint.adminNotes}
            </div>
          )}
        </article>

        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <section className="card">
            <h2 className="section-title" style={{ marginBottom: '0.85rem' }}>
              Tracking Timeline
            </h2>
            <TrackingTimeline complaint={complaint} />
          </section>

          {isAdmin && (
            <section className="card">
              <h2 className="section-title" style={{ marginBottom: '0.9rem' }}>
                Update Status
              </h2>
              <form onSubmit={handleStatusUpdate}>
                <div className="form-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                  >
                    {COMPLAINT_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="adminNotes">Official Remarks</label>
                  <textarea
                    id="adminNotes"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Add inspection notes or resolution details..."
                    maxLength={500}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoadingSpinner inline /> Saving Update...
                    </>
                  ) : (
                    'Save Status Update'
                  )}
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
