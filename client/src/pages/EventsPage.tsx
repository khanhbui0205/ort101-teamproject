import { useCallback, useEffect, useState } from "react";
import * as eventsApi from "../api/events-api";
import type { EventScope } from "../api/events-api";
import { EventCard } from "../components/EventCard";
import { EventFilters } from "../components/EventFilters";
import { EventStatsBar } from "../components/generated/EventStatsBar";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import type { AuthUser } from "../types/auth";
import type { CampusEvent } from "../types/event";

interface EventsPageProps {
  token: string | null;
  user: AuthUser | null;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export function EventsPage({ token, user, onNavigate, onLogout }: EventsPageProps) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [scope, setScope] = useState<EventScope>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user && scope !== "all") {
      setScope("all");
    }
  }, [user, scope]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await eventsApi.fetchEvents(
        { q: search, category, upcoming: upcomingOnly, scope },
        token
      );
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [search, category, upcomingOnly, scope, token]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  async function handleDelete(id: number) {
    if (!token) return;
    try {
      await eventsApi.deleteEvent(id, token);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  async function handleRsvp(id: number) {
    if (!token) return;
    setError(null);
    try {
      const summary = await eventsApi.rsvpEvent(id, token);
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === id ? { ...ev, rsvpCount: summary.rsvpCount, hasRsvped: summary.hasRsvped } : ev
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to book ticket");
    }
  }

  async function handleCancelRsvp(id: number) {
    if (!token) return;
    setError(null);
    try {
      const summary = await eventsApi.cancelRsvp(id, token);
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === id ? { ...ev, rsvpCount: summary.rsvpCount, hasRsvped: summary.hasRsvped } : ev
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel ticket");
    }
  }

  function handleClearFilters() {
    setSearch("");
    setCategory("");
    setUpcomingOnly(false);
    setScope("all");
  }

  const hasFilters = Boolean(search.trim() || category || upcomingOnly || scope !== "all");

  return (
    <div id="top" className="page-shell">
      <header className="hero-section">
        <div className="hero-inner">
          <Navbar
            currentPath="/"
            user={user}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />

          <div className="hero-content">
            <h1>Campus Event Hub</h1>
            <div className="hero-breadcrumb" aria-label="Breadcrumb">
              <span>CAMPUSHUB</span>
              <span className="hero-breadcrumb-sep">&rsaquo;</span>
              <span>EVENTS DASHBOARD</span>
            </div>
            <p className="subtitle">
              Discover and book tickets for student club events, workshops, concerts, and summits across campus.
            </p>
          </div>
        </div>
      </header>

      <main className="content-sheet">
        <div className="container">
          <EventStatsBar events={events} isAuthenticated={user !== null} />

          <EventFilters
            search={search}
            category={category}
            upcomingOnly={upcomingOnly}
            scope={scope}
            isAuthenticated={user !== null}
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
            onUpcomingChange={setUpcomingOnly}
            onScopeChange={setScope}
            onClear={handleClearFilters}
          />

          {error && (
            <p className="error-banner" role="alert">
              {error}
            </p>
          )}

          <section id="events-grid-section" aria-label="Upcoming Campus Events">
            <div className="section-header-row">
              <h2 aria-live="polite">Campus Events ({events.length})</h2>
              <span className="section-count-hint">
                {hasFilters ? "Filtered campus schedule" : "Showing all published club events"}
              </span>
            </div>

            {loading ? (
              <div className="events-grid" aria-busy="true" aria-label="Loading events">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="skeleton-card">
                    <div className="skeleton-media" />
                    <div className="skeleton-lines">
                      <div className="skeleton-line short" />
                      <div className="skeleton-line medium" />
                      <div className="skeleton-line" />
                    </div>
                  </div>
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="18" x="3" y="4" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                </div>
                <p>
                  {hasFilters
                    ? "No events match your current filters."
                    : "No events yet. Create the first campus event!"}
                </p>
                {hasFilters ? (
                  <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
                    Clear filters
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onNavigate(user ? "/create" : "/auth")}
                  >
                    {user ? "Create Event" : "Sign In to Create Event"}
                  </button>
                )}
              </div>
            ) : (
              <div className="events-grid">
                {events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    currentUserId={user?.id ?? null}
                    onViewDetails={(ev) => onNavigate(`/events/${ev.id}`)}
                    onEdit={(ev) => onNavigate(`/events/${ev.id}/edit`)}
                    onDelete={(id) => void handleDelete(id)}
                    onRsvp={(id) => void handleRsvp(id)}
                    onCancelRsvp={(id) => void handleCancelRsvp(id)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
