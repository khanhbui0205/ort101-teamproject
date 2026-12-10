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
        <span className="stat-label">Matching Events</span>
        <strong className="stat-value">{events.length}</strong>
      </div>
      <div className="card stat-tile">
        <span className="stat-label">Upcoming</span>
        <strong className="stat-value">{upcomingCount}</strong>
      </div>
      <div className="card stat-tile">
        <span className="stat-label">Open Seats</span>
        <strong className="stat-value">{openSeatsCount}</strong>
      </div>
      {isAuthenticated && (
        <div className="card stat-tile stat-tile-accent">
          <span className="stat-label">Your RSVPs</span>
          <strong className="stat-value">{myRsvpCount}</strong>
        </div>
      )}
    </section>
  );
}

