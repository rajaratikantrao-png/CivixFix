function IconBase({ children, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function ClipboardIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </IconBase>
  );
}

export function ClockIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </IconBase>
  );
}

export function WrenchIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </IconBase>
  );
}

export function CheckCircleIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </IconBase>
  );
}

export function TrendingUpIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </IconBase>
  );
}

export function SearchIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </IconBase>
  );
}

export function ActivityIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </IconBase>
  );
}

export function RoadIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <path d="M4 19 8 5" />
      <path d="M16 5l4 14" />
      <path d="M12 6v2" />
      <path d="M12 11v2" />
      <path d="M12 16v2" />
    </IconBase>
  );
}

export function DropletIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </IconBase>
  );
}

export function TrashIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </IconBase>
  );
}

export function LightbulbIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </IconBase>
  );
}

export function DrainageIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M6 4v4" />
      <path d="M12 4v4" />
      <path d="M18 4v4" />
    </IconBase>
  );
}

export function FolderIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </IconBase>
  );
}

export function getCategoryIcon(category, size = 20) {
  switch (category) {
    case 'Road Damage':
      return <RoadIcon size={size} />;
    case 'Water Supply':
      return <DropletIcon size={size} />;
    case 'Garbage':
      return <TrashIcon size={size} />;
    case 'Street Light':
      return <LightbulbIcon size={size} />;
    case 'Drainage':
      return <DrainageIcon size={size} />;
    default:
      return <FolderIcon size={size} />;
  }
}
