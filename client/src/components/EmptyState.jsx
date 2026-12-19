import { Link } from 'react-router-dom';

export default function EmptyState({
  icon = '📋',
  title,
  message,
  actionLabel,
  actionTo,
}) {
  return (
    <div className="card empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
