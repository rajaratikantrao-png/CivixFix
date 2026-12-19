import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import IssueCard from '../components/IssueCard';
import ComplaintFilters from '../components/ComplaintFilters';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function MyIssuesPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');

  const loadMyComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (status !== 'All') params.status = status;
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/complaints/my', { params });
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your complaints.'));
    } finally {
      setLoading(false);
    }
  }, [status, category, search]);

  useEffect(() => {
    loadMyComplaints();
  }, [loadMyComplaints]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="page-subtitle">
            Browse, filter, and track complaints submitted from your account.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/track" className="btn btn-secondary btn-sm">
            Track by ID
          </Link>
          <Link to="/submit-complaint" className="btn btn-primary btn-sm">
            + Submit Complaint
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
        <LoadingSpinner label="Loading your complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon="📭"
          title="No complaints found"
          message="No complaints match your current search or filter selection."
          actionLabel="Submit a Complaint"
          actionTo="/submit-complaint"
        />
      ) : (
        <div className="grid-2">
          {complaints.map((complaint) => (
            <IssueCard key={complaint._id} complaint={complaint} />
          ))}
        </div>
      )}
    </div>
  );
}
