import type { CampusEvent } from "../../types/event";

interface EventStatsBarProps {
  events: CampusEvent[];
  isAuthenticated: boolean;
}

export function EventStatsBar({ events, isAuthenticated }: EventStatsBarProps) {
  const now = Date.now();
  const upcomingCount = events.filter((ev) => new Date(ev.eventDate).getTime() >= now).length;
  const openSeatsCount = events.reduce(
    (sum, ev) => sum + Math.max(0, ev.capacity - ev.rsvpCount),
    0
  );
  const myRsvpCount = events.filter((ev) => ev.hasRsvped).length;

  return (
    <section className="stats-bar" aria-label="Event summary statistics">
      <div className="card stat-tile">
        <div className="stat-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </div>
        <div className="stat-body">
          <span className="stat-label">Matching Events</span>
          <strong className="stat-value">{events.length}</strong>
        </div>
      </div>

      <div className="card stat-tile">
        <div className="stat-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div className="stat-body">
          <span className="stat-label">Upcoming</span>
          <strong className="stat-value">{upcomingCount}</strong>
        </div>
      </div>

      <div className="card stat-tile">
        <div className="stat-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <div className="stat-body">
          <span className="stat-label">Open Seats</span>
          <strong className="stat-value">{openSeatsCount}</strong>
        </div>
      </div>

      {isAuthenticated && (
        <div className="card stat-tile stat-tile-accent">
          <div className="stat-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <div className="stat-body">
            <span className="stat-label">Your RSVPs</span>
            <strong className="stat-value">{myRsvpCount}</strong>
          </div>
        </div>
      )}
    </section>
  );
}
