import { useState } from "react";
import type { CampusEvent } from "../types/event";
import { formatShortDate, getCategoryBadgeClass, getEventCoverUrl } from "../utils/event-visuals";

interface EventCardProps {
  event: CampusEvent;
  currentUserId: number | null;
  onViewDetails: (event: CampusEvent) => void;
  onEdit: (event: CampusEvent) => void;
  onDelete: (id: number) => void;
  onRsvp: (id: number) => void;
  onCancelRsvp: (id: number) => void;
}

export function EventCard({
  event,
  currentUserId,
  onViewDetails,
  onEdit,
  onDelete,
  onRsvp,
  onCancelRsvp,
}: EventCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const formattedDate = new Date(event.eventDate).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const shortDate = formatShortDate(event.eventDate);
  const isOwner = currentUserId !== null && event.organizerId === currentUserId;
  const isFull = event.rsvpCount >= event.capacity;
  const fillPercent = Math.min(100, Math.round((event.rsvpCount / Math.max(1, event.capacity)) * 100));
  const coverUrl = getEventCoverUrl(event.category, event.id, event.imageUrl);

  return (
    <article className="card event-card">
      <div
        className="event-card-media event-card-clickable"
        onClick={() => onViewDetails(event)}
        role="button"
        tabIndex={0}
        aria-label={`View details for ${event.title}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onViewDetails(event);
          }
        }}
      >
        {!imgFailed && (
          <img
            src={coverUrl}
            alt={`${event.title} cover`}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        )}
        {event.hasRsvped && <span className="event-card-going-pill">Going</span>}
      </div>

      <div className="event-card-body">
        <div className="event-card-header">
          <div className="event-card-meta-left">
            <span className={getCategoryBadgeClass(event.category)}>{event.category}</span>
            <span className="event-date-inline">{shortDate}</span>
          </div>
        </div>

        <h3 className="event-card-clickable" onClick={() => onViewDetails(event)}>
          {event.title}
        </h3>
        <p className="description">{event.description}</p>

        <div className="event-info-list">
          <p className="meta meta-location">
            <svg
              className="meta-icon-accent"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{event.location}</span>
          </p>
          <p className="meta">
            <svg
              className="meta-icon-primary"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="4" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <span>{formattedDate}</span>
          </p>
          {event.organizer && (
            <p className="meta">
              <svg
                className="meta-icon-primary"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Host: {event.organizer.name}</span>
            </p>
          )}
        </div>

        <div className="capacity-block">
          <div className="capacity-row">
            <span className="capacity-text">
              Seats: {event.rsvpCount} / {event.capacity}
            </span>
            <span className="capacity-percent">{fillPercent}%</span>
          </div>
          <div className="capacity-track" aria-hidden="true">
            <div
              className={`capacity-fill${isFull ? " capacity-fill-full" : ""}`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onViewDetails(event)}
          >
            Details
          </button>
          {currentUserId !== null &&
            (event.hasRsvped ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onCancelRsvp(event.id)}
              >
                Cancel RSVP
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={isFull}
                onClick={() => onRsvp(event.id)}
              >
                {isFull ? "Full" : "RSVP"}
              </button>
            ))}
          {isOwner && (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onEdit(event)}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(event.id)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
