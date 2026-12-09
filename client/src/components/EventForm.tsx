import { FormEvent, useEffect, useState } from "react";
import { EVENT_CATEGORIES, type CampusEvent, type EventCategory, type EventPayload } from "../types/event";

interface EventFormProps {
  editingEvent: CampusEvent | null;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancelEdit: () => void;
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function EventForm({ editingEvent, onSubmit, onCancelEdit }: EventFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EventCategory>("Tech");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [capacity, setCapacity] = useState("50");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDescription(editingEvent.description);
      setCategory(editingEvent.category);
      setLocation(editingEvent.location);
      setEventDate(toDatetimeLocalValue(editingEvent.eventDate));
      setCapacity(String(editingEvent.capacity));
      setError(null);
    } else {
      setTitle("");
      setDescription("");
      setCategory("Tech");
      setLocation("");
      setEventDate("");
      setCapacity("50");
      setError(null);
    }
  }, [editingEvent]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!location.trim()) {
      setError("Location is required");
      return;
    }
    if (!eventDate) {
      setError("Event date is required");
      return;
    }
    const parsedCapacity = Number(capacity);
    if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      setError("Capacity must be at least 1");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || "Campus club event",
        category,
        location: location.trim(),
        eventDate: new Date(eventDate).toISOString(),
        capacity: parsedCapacity,
      });
      if (!editingEvent) {
        setTitle("");
        setDescription("");
        setLocation("");
        setEventDate("");
        setCapacity("50");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card event-form" onSubmit={handleSubmit}>
      <h2>{editingEvent ? "Edit Event" : "Create New Event"}</h2>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="event-title">Title</label>
          <input
            id="event-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. AI Agents Workshop"
          />
        </div>
        <div className="field">
          <label htmlFor="event-category">Category</label>
          <select
            id="event-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="event-location">Location</label>
          <input
            id="event-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Hall A204"
          />
        </div>
        <div className="field">
          <label htmlFor="event-date">Date & Time</label>
          <input
            id="event-date"
            type="datetime-local"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="event-capacity">Capacity</label>
          <input
            id="event-capacity"
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />
        </div>
        <div className="field field-full">
          <label htmlFor="event-description">Description</label>
          <textarea
            id="event-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What will happen at this event?"
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : editingEvent ? "Save Changes" : "Create Event"}
        </button>
        {editingEvent && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

