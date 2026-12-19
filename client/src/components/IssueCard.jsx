import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import { getAssetUrl } from '../services/api';

export default function IssueCard({
  issue,
  complaint,
  detailBasePath = '/complaints',
}) {
  const item = complaint || issue;
  if (!item) return null;

  const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const shortDescription =
    item.description.length > 135
      ? `${item.description.slice(0, 135)}...`
      : item.description;

  return (
    <article className="card complaint-card">
      <div className="complaint-card-top">
        <div>
          {item.trackingId && (
            <div style={{ marginBottom: '0.35rem' }}>
              <span className="tracking-pill">{item.trackingId}</span>
            </div>
          )}
          <Link
            to={`${detailBasePath}/${item._id}`}
            className="complaint-title-link"
          >
            {item.title}
          </Link>
        </div>
        <StatusBadge status={item.status} />
      </div>

      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
        <span className="badge badge-blue">{item.category}</span>
        {item.image && <span className="badge badge-neutral">Photo Attached</span>}
      </div>

      {item.image && (
        <img
          src={getAssetUrl(item.image)}
          alt={item.title}
          className="complaint-thumb"
        />
      )}

      <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
        {shortDescription}
      </p>

      <div className="complaint-meta">
        <span>Location: {item.location}</span>
        <span>Submitted: {formattedDate}</span>
        {item.citizenId?.name && <span>By: {item.citizenId.name}</span>}
      </div>
    </article>
  );
}
