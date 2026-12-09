import { useCallback, useEffect, useState } from "react";
import * as eventsApi from "../api/events-api";
import { EventCard } from "../components/EventCard";
import { EventFilters } from "../components/EventFilters";
import { EventForm } from "../components/EventForm";
import type { CampusEvent, EventPayload } from "../types/event";

export function EventsPage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await eventsApi.fetchEvents({
        q: search,
        category,
        upcoming: upcomingOnly,
      });
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [search, category, upcomingOnly]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  async function handleSave(payload: EventPayload) {
    if (editingEvent) {
      await eventsApi.updateEvent(editingEvent.id, payload);
      setEditingEvent(null);
    } else {
      await eventsApi.createEvent(payload);
    }
    await loadEvents();
  }

  async function handleDelete(id: number) {
    try {
      await eventsApi.deleteEvent(id);
      if (editingEvent?.id === id) {
        setEditingEvent(null);
      }
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  function handleClearFilters() {
    setSearch("");
    setCategory("");
    setUpcomingOnly(false);
  }

  const hasFilters = Boolean(search.trim() || category || upcomingOnly);

  return (
    <main className="container">
      <header className="page-header">
        <div>
          <h1>Campus Event Hub</h1>
          <p className="subtitle">Discover and manage student club events across campus</p>
        </div>
      </header>

      <EventForm
        editingEvent={editingEvent}
        onSubmit={handleSave}
        onCancelEdit={() => setEditingEvent(null)}
      />

      <EventFilters
        search={search}
        category={category}
        upcomingOnly={upcomingOnly}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onUpcomingChange={setUpcomingOnly}
        onClear={handleClearFilters}
      />

      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}

      <section aria-label="Upcoming Campus Events">
        <h2>Campus Events ({events.length})</h2>
        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <p>
              {hasFilters
                ? "No events match your current filters."
                : "No events yet. Create the first campus event above."}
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
                onEdit={setEditingEvent}
                onDelete={(id) => void handleDelete(id)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
