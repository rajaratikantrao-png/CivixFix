const STATUS_CLASS_MAP = {
  Pending: 'badge badge-pending',
  'In Progress': 'badge badge-progress',
  Resolved: 'badge badge-resolved',
  Rejected: 'badge badge-rejected',
};

export function StatusBadge({ status }) {
  return (
    <span className={STATUS_CLASS_MAP[status] || 'badge badge-neutral'}>
      {status}
    </span>
  );
}
