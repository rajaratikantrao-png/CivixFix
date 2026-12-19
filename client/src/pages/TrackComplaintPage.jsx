import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage, getAssetUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import TrackingTimeline from '../components/TrackingTimeline';
import LoadingSpinner from '../components/LoadingSpinner';

export default function TrackComplaintPage() {
  const { showError } = useToast();
  const [trackingId, setTrackingId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const normalizedId = trackingId.trim().toUpperCase();
    if (!normalizedId) {
      const msg = 'Please enter a tracking ID such as CFX-2026-0001.';
      setError(msg);
      showError(msg);
      return;
    }

    setLoading(true);
    setError('');
    setComplaint(null);

    try {
      const { data } = await api.get(
        `/complaints/track/${encodeURIComponent(normalizedId)}`
      );
      setComplaint(data.complaint);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Unable to find complaint.');
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="card">
        <h1 className="page-title">Track Complaint &amp; Timeline</h1>
        <p className="page-subtitle" style={{ marginBottom: '1rem' }}>
          Enter your unique tracking ID (for example, <code>CFX-2026-0001</code>)
          to inspect its status timeline.
        </p>

        <form onSubmit={handleSearch} className="track-search-row">
          <input
            type="text"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            placeholder="Enter tracking ID (e.g. CFX-2026-0001)"
            aria-label="Tracking ID"
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <LoadingSpinner inline /> Searching...
              </>
            ) : (
              'Track Complaint'
            )}
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner label="Looking up complaint record..." />}

      {error && <div className="alert alert-error">{error}</div>}

      {complaint && (
        <div className="grid-2">
          <article className="card">
            <div className="complaint-card-top" style={{ marginBottom: '0.75rem' }}>
              <div>
                <div style={{ marginBottom: '0.35rem' }}>
                  <span className="tracking-pill">{complaint.trackingId}</span>
                </div>
                <h2 className="section-title" style={{ fontSize: '1.2rem' }}>
                  {complaint.title}
                </h2>
              </div>
              <StatusBadge status={complaint.status} />
            </div>

            <div className="complaint-meta" style={{ marginBottom: '0.9rem' }}>
              <span>
                <strong>Category:</strong> {complaint.category}
              </span>
              <span>
                <strong>Location:</strong> {complaint.location}
              </span>
            </div>

            {complaint.image && (
              <img
                src={getAssetUrl(complaint.image)}
                alt={complaint.title}
                className="complaint-image"
              />
            )}

            <p style={{ whiteSpace: 'pre-line', color: 'var(--text-secondary)' }}>
              {complaint.description}
            </p>

            {complaint.adminNotes && (
              <div className="alert alert-info">
                <strong>Municipal Remarks:</strong> {complaint.adminNotes}
              </div>
            )}

            <Link
              to={`/complaints/${complaint._id}`}
              className="btn btn-secondary btn-sm"
            >
              Open Full Details
            </Link>
          </article>

          <section className="card">
            <h2 className="section-title" style={{ marginBottom: '0.85rem' }}>
              Tracking Timeline
            </h2>
            <TrackingTimeline complaint={complaint} />
          </section>
        </div>
      )}
    </div>
  );
}
