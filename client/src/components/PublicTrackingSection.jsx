import { useCallback, useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../services/api';
import { StatusBadge } from './StatusBadge';
import TrackingTimeline from './TrackingTimeline';
import LoadingSpinner from './LoadingSpinner';
import { SearchIcon } from './Icons';

export default function PublicTrackingSection({ trackSelection }) {
  const [trackingInput, setTrackingInput] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookupTrackingId = useCallback(async (rawId) => {
    const normalized = rawId.trim().toUpperCase();

    if (!normalized) {
      setError('Please enter a complaint tracking ID (e.g. CFX-2026-0001).');
      setComplaint(null);
      return;
    }

    if (!/^CFX-\d{4}-\d{4,}$/.test(normalized)) {
      setError('Invalid format. Tracking IDs look like CFX-2026-0001.');
      setComplaint(null);
      return;
    }

    setLoading(true);
    setError('');
    setComplaint(null);

    try {
      const { data } = await api.get(
        `/complaints/public/track/${encodeURIComponent(normalized)}`
      );
      setComplaint(data.complaint);
    } catch (err) {
      setError(
        getApiErrorMessage(err, `No complaint found for ${normalized}.`)
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!trackSelection?.trackingId) return;
    setTrackingInput(trackSelection.trackingId);
    lookupTrackingId(trackSelection.trackingId);
  }, [trackSelection, lookupTrackingId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    lookupTrackingId(trackingInput);
  };

  return (
    <section id="track-complaint" className="dashboard-section">
      <div className="card track-hero-card">
        <div className="page-header" style={{ marginBottom: '0.85rem' }}>
          <div>
            <h2 className="section-title-lg">Track Your Complaint</h2>
            <p className="page-subtitle">
              Check real-time complaint progress using your tracking ID — no
              login required.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="track-search-row">
          <input
            type="text"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="Enter Tracking ID (e.g. CFX-2026-0001)"
            aria-label="Complaint Tracking ID"
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <LoadingSpinner inline /> Tracking...
              </>
            ) : (
              <>
                <SearchIcon size={16} /> Track Complaint
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="alert alert-error" style={{ marginTop: '1rem', marginBottom: 0 }}>
            {error}
          </div>
        )}

        {loading && (
          <div style={{ marginTop: '1rem' }}>
            <LoadingSpinner label="Fetching complaint status..." />
          </div>
        )}

        {complaint && (
          <div className="track-result-grid">
            <div className="track-result-summary">
              <div className="complaint-card-top" style={{ marginBottom: '0.65rem' }}>
                <div>
                  <span className="tracking-pill">{complaint.trackingId}</span>
                  <h3 className="section-title" style={{ marginTop: '0.45rem' }}>
                    {complaint.title}
                  </h3>
                </div>
                <StatusBadge status={complaint.status} />
              </div>

              <div className="complaint-meta" style={{ marginBottom: '0.75rem' }}>
                <span>
                  <strong>Category:</strong> {complaint.category}
                </span>
                <span>
                  <strong>Location:</strong> {complaint.location}
                </span>
                <span>
                  <strong>Submitted:</strong>{' '}
                  {new Date(complaint.createdAt).toLocaleString()}
                </span>
                <span>
                  <strong>Last Updated:</strong>{' '}
                  {new Date(complaint.updatedAt).toLocaleString()}
                </span>
              </div>

              {complaint.adminNotes && (
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  <strong>Municipal Remarks:</strong> {complaint.adminNotes}
                </div>
              )}
            </div>

            <div className="track-result-timeline">
              <h4 className="section-title" style={{ marginBottom: '0.65rem', fontSize: '0.96rem' }}>
                Resolution Timeline
              </h4>
              <TrackingTimeline complaint={complaint} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
