import type { CampusEvent } from "../types/event";

interface EventCardProps {
  event: CampusEvent;
  currentUserId: number | null;
  onEdit: (event: CampusEvent) => void;
  onDelete: (id: number) => void;
}

export function EventCard({ event, currentUserId, onEdit, onDelete }: EventCardProps) {
  const formattedDate = new Date(event.eventDate).toLocaleString();
  const isOwner = currentUserId !== null && event.organizerId === currentUserId;

  return (
    <article className="card event-card">
      <div className="event-card-header">
        <span className="badge">{event.category}</span>
        <span className="meta">Capacity: {event.capacity}</span>
      </div>
      <h3>{event.title}</h3>
      <p className="description">{event.description}</p>
      <p className="meta">
        <strong>Where:</strong> {event.location}
      </p>
      <p className="meta">
        <strong>When:</strong> {formattedDate}
      </p>
      {event.organizer && (
        <p className="meta">
          <strong>Organizer:</strong> {event.organizer.name}
        </p>
      )}
      {isOwner && (
        <div className="card-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onEdit(event)}>
            Edit
          </button>
          <button type="button" className="btn btn-danger" onClick={() => onDelete(event.id)}>
            Delete
          </button>
        </div>
      )}
    </article>
  );
}
