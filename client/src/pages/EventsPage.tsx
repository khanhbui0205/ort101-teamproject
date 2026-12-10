import { useCallback, useEffect, useState } from "react";
import * as authApi from "../api/auth-api";
import * as eventsApi from "../api/events-api";
import type { EventScope } from "../api/events-api";
import { AuthPanel } from "../components/AuthPanel";
import { EventCard } from "../components/EventCard";
import { EventDetailModal } from "../components/EventDetailModal";
import { EventFilters } from "../components/EventFilters";
import { EventForm } from "../components/EventForm";
import { EventStatsBar } from "../components/generated/EventStatsBar";
import type { AuthResponse, AuthUser } from "../types/auth";
import type { CampusEvent, EventPayload } from "../types/event";

const TOKEN_KEY = "campus_event_hub_token";

export function EventsPage() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [scope, setScope] = useState<EventScope>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    let cancelled = false;
    authApi
      .fetchMe(token)
      .then((res) => {
        if (!cancelled) setUser(res.user);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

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

  function handleAuthSuccess(auth: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, auth.token);
    setToken(auth.token);
    setUser(auth.user);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setEditingEvent(null);
    setScope("all");
  }

  async function handleSave(payload: EventPayload) {
    if (!token) {
      throw new Error("Please sign in to create or edit events");
    }
    if (editingEvent) {
      await eventsApi.updateEvent(editingEvent.id, payload, token);
      setEditingEvent(null);
    } else {
      await eventsApi.createEvent(payload, token);
    }
    await loadEvents();
  }

  async function handleDelete(id: number) {
    if (!token) return;
    try {
      await eventsApi.deleteEvent(id, token);
      if (editingEvent?.id === id) {
        setEditingEvent(null);
      }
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
      setError(err instanceof Error ? err.message : "Failed to RSVP");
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
      setError(err instanceof Error ? err.message : "Failed to cancel RSVP");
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
    <main className="container">
      <header className="page-header">
        <div>
          <h1>Campus Event Hub</h1>
          <p className="subtitle">Discover and manage student club events across campus</p>
        </div>
        {user && (
          <AuthPanel
            user={user}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
          />
        )}
      </header>

      {!user ? (
        <AuthPanel
          user={null}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
        />
      ) : (
        <EventForm
          editingEvent={editingEvent}
          onSubmit={handleSave}
          onCancelEdit={() => setEditingEvent(null)}
        />
      )}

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

      <EventStatsBar events={events} isAuthenticated={user !== null} />

      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}

      <section aria-label="Upcoming Campus Events">
        <h2 aria-live="polite">Campus Events ({events.length})</h2>
        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <p>
              {hasFilters
                ? "No events match your current filters."
                : "No events yet. Sign in to create the first campus event."}
            </p>
            {hasFilters && (
              <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
                Clear filters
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
                onViewDetails={setSelectedEvent}
                onEdit={setEditingEvent}
                onDelete={(id) => void handleDelete(id)}
                onRsvp={(id) => void handleRsvp(id)}
                onCancelRsvp={(id) => void handleCancelRsvp(id)}
              />
            ))}
          </div>
        )}
      </section>

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </main>
  );
}
