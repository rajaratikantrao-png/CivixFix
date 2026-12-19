export default function LoadingSpinner({
  label = 'Loading...',
  inline = false,
}) {
  if (inline) {
    return <span className="spinner spinner-sm" aria-hidden="true" />;
  }

  return (
    <div className="card spinner-box" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
