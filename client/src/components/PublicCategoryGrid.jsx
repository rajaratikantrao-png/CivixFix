import { COMPLAINT_CATEGORIES } from '../constants/issueOptions';
import { getCategoryIcon } from './Icons';

export default function PublicCategoryGrid({
  byCategory = [],
  totalComplaints = 0,
  activeCategory,
  onSelectCategory,
}) {
  const countMap = {};
  byCategory.forEach((entry) => {
    countMap[entry.category] = entry.count;
  });

  return (
    <div className="category-grid">
      {COMPLAINT_CATEGORIES.map((category) => {
        const count = countMap[category] ?? 0;
        const share =
          totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0;
        const isSelected = activeCategory === category;

        return (
          <button
            key={category}
            type="button"
            className={`card category-card ${isSelected ? 'selected' : ''}`}
            onClick={() =>
              onSelectCategory(isSelected ? 'All' : category)
            }
          >
            <div className="category-card-top">
              <span className="category-icon-box">
                {getCategoryIcon(category, 20)}
              </span>
              <span className="category-count">{count}</span>
            </div>
            <div className="category-name">{category}</div>
            <div className="category-share">
              {share}% of total complaints
            </div>
          </button>
        );
      })}
    </div>
  );
}
