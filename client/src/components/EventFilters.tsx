import type { EventScope } from "../api/events-api";
import { EVENT_CATEGORIES } from "../types/event";

interface EventFiltersProps {
  search: string;
  category: string;
  upcomingOnly: boolean;
  scope: EventScope;
  isAuthenticated: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onUpcomingChange: (value: boolean) => void;
  onScopeChange: (scope: EventScope) => void;
  onClear: () => void;
}

const SCOPE_OPTIONS: { value: EventScope; label: string }[] = [
  { value: "all", label: "All Events" },
  { value: "mine", label: "My Events" },
  { value: "rsvped", label: "My RSVPs" },
];

export function EventFilters({
  search,
  category,
  upcomingOnly,
  scope,
  isAuthenticated,
  onSearchChange,
  onCategoryChange,
  onUpcomingChange,
  onScopeChange,
  onClear,
}: EventFiltersProps) {
  const hasActiveFilters = Boolean(search.trim() || category || upcomingOnly || scope !== "all");

  return (
    <section id="filters-section" className="card filter-bar" aria-label="Filter events">
      {isAuthenticated && (
        <div className="filter-bar-top">
          <div className="scope-tabs" role="tablist" aria-label="Event view scope">
            {SCOPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={scope === opt.value}
                className={`btn ${scope === opt.value ? "btn-primary" : "btn-secondary"}`}
                onClick={() => onScopeChange(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClear}>
              Clear filters
            </button>
          )}
        </div>
      )}

      <div className="filter-grid">
        <div className="field">
          <label htmlFor="filter-search">Search events</label>
          <div className="input-with-icon">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="filter-search"
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title, description, or location..."
            />
          </div>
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
          {!isAuthenticated && hasActiveFilters && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClear}>
              Clear filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
