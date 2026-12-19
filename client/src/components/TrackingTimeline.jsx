export default function TrackingTimeline({ complaint }) {
  if (!complaint) return null;

  const { status, createdAt, updatedAt, adminNotes } = complaint;
  const submittedTime = new Date(createdAt).toLocaleString();
  const updatedTime = new Date(updatedAt).toLocaleString();

  const isRejected = status === 'Rejected';
  const isInProgress = status === 'In Progress';
  const isResolved = status === 'Resolved';

  const steps = isRejected
    ? [
        {
          key: 'submitted',
          title: 'Complaint Submitted',
          description: `Logged in system on ${submittedTime}.`,
          state: 'completed',
          marker: '✓',
        },
        {
          key: 'rejected',
          title: 'Complaint Rejected',
          description: adminNotes
            ? `Updated on ${updatedTime}: ${adminNotes}`
            : `Marked as Rejected on ${updatedTime}.`,
          state: 'rejected',
          marker: '!',
        },
      ]
    : [
        {
          key: 'submitted',
          title: 'Submitted & Pending Review',
          description: `Complaint registered on ${submittedTime}.`,
          state: status === 'Pending' ? 'current' : 'completed',
          marker: status === 'Pending' ? '1' : '✓',
        },
        {
          key: 'in-progress',
          title: 'In Progress',
          description: isInProgress
            ? `Municipal review underway (updated ${updatedTime}).`
            : isResolved
              ? 'Processed by municipal team.'
              : 'Waiting for municipal team assignment.',
          state: isInProgress ? 'current' : isResolved ? 'completed' : '',
          marker: isResolved ? '✓' : '2',
        },
        {
          key: 'resolved',
          title: 'Resolved',
          description: isResolved
            ? adminNotes
              ? `Closed on ${updatedTime}: ${adminNotes}`
              : `Complaint resolved on ${updatedTime}.`
            : 'Pending final resolution.',
          state: isResolved ? 'completed' : '',
          marker: isResolved ? '✓' : '3',
        },
      ];

  return (
    <div className="timeline">
      {steps.map((step) => (
        <div
          key={step.key}
          className={`timeline-step ${step.state}`.trim()}
        >
          <div className="timeline-dot">{step.marker}</div>
          <div className="timeline-body">
            <div className="timeline-title">{step.title}</div>
            <div className="timeline-desc">{step.description}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
