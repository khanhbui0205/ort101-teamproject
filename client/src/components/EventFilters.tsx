import { EVENT_CATEGORIES } from "../types/event";

interface EventFiltersProps {
  search: string;
  category: string;
  upcomingOnly: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onUpcomingChange: (value: boolean) => void;
  onClear: () => void;
}

export function EventFilters({
  search,
  category,
  upcomingOnly,
  onSearchChange,
  onCategoryChange,
  onUpcomingChange,
  onClear,
}: EventFiltersProps) {
  const hasActiveFilters = Boolean(search.trim() || category || upcomingOnly);

  return (
    <section className="card filter-bar" aria-label="Filter events">
      <div className="filter-grid">
        <div className="field">
          <label htmlFor="filter-search">Search events</label>
          <input
            id="filter-search"
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, description, or location"
          />
        </div>
        <div className="field">
          <label htmlFor="filter-category">Filter by category</label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <option value="">All categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-toggle">
          <label htmlFor="filter-upcoming" className="checkbox-label">
            <input
              id="filter-upcoming"
              type="checkbox"
              checked={upcomingOnly}
              onChange={(e) => onUpcomingChange(e.target.checked)}
            />
            Upcoming only
          </label>
          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary" onClick={onClear}>
              Clear filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

