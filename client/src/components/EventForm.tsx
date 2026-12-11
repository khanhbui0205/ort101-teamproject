import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { uploadEventImage } from "../api/uploads-api";
import { EVENT_CATEGORIES, type CampusEvent, type EventCategory, type EventPayload } from "../types/event";

interface EventFormProps {
  editingEvent: CampusEvent | null;
  token?: string | null;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancelEdit: () => void;
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function EventForm({ editingEvent, token, onSubmit, onCancelEdit }: EventFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EventCategory>("Tech");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [capacity, setCapacity] = useState("50");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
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
      setImageUrl(editingEvent.imageUrl ?? "");
      setError(null);
    } else {
      setTitle("");
      setDescription("");
      setCategory("Tech");
      setLocation("");
      setEventDate("");
      setCapacity("50");
      setImageUrl("");
      setError(null);
    }
  }, [editingEvent]);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!token) {
      setError("Please sign in to upload an image");
      return;
    }
    setError(null);
    setUploadingImage(true);
    try {
      const uploadedUrl = await uploadEventImage(file, token);
      setImageUrl(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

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
        imageUrl: imageUrl.trim() ? imageUrl.trim() : null,
      });
      if (!editingEvent) {
        setTitle("");
        setDescription("");
        setLocation("");
        setEventDate("");
        setCapacity("50");
        setImageUrl("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      id="event-form-section"
      className={`card event-form${editingEvent ? " event-form-editing" : ""}`}
      onSubmit={handleSubmit}
    >
      <div className="event-form-header">
        <h2>{editingEvent ? "Edit Event" : "Create New Event"}</h2>
        <span className="event-form-badge">
          {editingEvent ? "Editing Mode" : "Organizer Studio"}
        </span>
      </div>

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
        <div className="field">
          <label htmlFor="event-image-url">Cover Image URL (or upload below)</label>
          <input
            id="event-image-url"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
          />
        </div>

        <div className="field field-full">
          <label htmlFor="event-image-file">Upload Event Cover (Cloudinary)</label>
          <div className="image-upload-row">
            <label htmlFor="event-image-file" className="btn btn-secondary btn-sm upload-trigger">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" x2="12" y1="3" y2="15" />
              </svg>
              <span>{uploadingImage ? "Uploading..." : "Choose Image"}</span>
            </label>
            <input
              id="event-image-file"
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploadingImage}
              onChange={(e) => void handleFileChange(e)}
            />
            {imageUrl && (
              <div className="upload-preview-chip">
                <img src={imageUrl} alt="Event cover preview" className="upload-preview-thumb" />
                <span className="upload-preview-text">Cover ready</span>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setImageUrl("")}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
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
        <button type="submit" className="btn btn-primary" disabled={submitting || uploadingImage}>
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
