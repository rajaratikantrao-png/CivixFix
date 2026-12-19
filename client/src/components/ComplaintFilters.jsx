import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} from '../constants/issueOptions';

export default function ComplaintFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  searchPlaceholder = 'Search by tracking ID, title, or location...',
}) {
  return (
    <div className="card filter-bar">
      <input
        type="text"
        placeholder={searchPlaceholder}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search complaints"
      />
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Filter by category"
      >
        <option value="All">All Categories</option>
        {COMPLAINT_CATEGORIES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter by status"
      >
        <option value="All">All Statuses</option>
        {COMPLAINT_STATUSES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  );
}
