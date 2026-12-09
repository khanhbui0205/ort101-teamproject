import { useEffect, useState } from "react";
import * as eventsApi from "../api/events-api";
import { EventCard } from "../components/EventCard";
import { EventForm } from "../components/EventForm";
import type { CampusEvent, EventPayload } from "../types/event";

export function EventsPage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadEvents() {
    setLoading(true);
    setError(null);
    try {
      const data = await eventsApi.fetchEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  async function handleSave(payload: EventPayload) {
    if (editingEvent) {
      const updated = await eventsApi.updateEvent(editingEvent.id, payload);
      setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
      setEditingEvent(null);
    } else {
      const created = await eventsApi.createEvent(payload);
      setEvents((prev) => [...prev, created].sort((a, b) => a.eventDate.localeCompare(b.eventDate)));
    }
  }

  async function handleDelete(id: number) {
    try {
      await eventsApi.deleteEvent(id);
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
      if (editingEvent?.id === id) {
        setEditingEvent(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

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
          <p className="empty-state">No events yet. Create the first campus event above.</p>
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

