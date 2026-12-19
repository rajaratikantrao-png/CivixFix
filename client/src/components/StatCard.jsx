export default function StatCard({
  label,
  value,
  helper,
  variant = 'primary',
  icon,
}) {
  const variantClass =
    variant !== 'primary' ? `stat-card-${variant}` : '';

  return (
    <div className={`card stat-card ${variantClass}`.trim()}>
      <div className="stat-top-row">
        <div className="stat-label">{label}</div>
        {icon && (
          <div className={`stat-icon stat-icon-${variant}`} aria-hidden="true">
            {icon}
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {helper && <div className="stat-helper">{helper}</div>}
    </div>
  );
}
