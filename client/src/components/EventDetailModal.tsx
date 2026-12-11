import { useEffect, useState } from "react";
import type { CampusEvent } from "../types/event";
import { getCategoryBadgeClass, getEventCoverUrl } from "../utils/event-visuals";

interface EventDetailModalProps {
  event: CampusEvent | null;
  onClose: () => void;
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const fillPercent = Math.min(100, Math.round((event.rsvpCount / Math.max(1, event.capacity)) * 100));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card modal-card">
        <div className="modal-hero-cover">
          {!imgFailed && (
            <img
              src={getEventCoverUrl(event.category, event.id)}
              alt={`${event.title} cover`}
              onError={() => setImgFailed(true)}
            />
          )}
          <div className="modal-hero-overlay">
            <span className={getCategoryBadgeClass(event.category)}>{event.category}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="modal-body">
          <h2 id="detail-modal-title">{event.title}</h2>
          <p className="description">{event.description}</p>

          <div className="modal-meta-grid">
            <p className="meta">
              <strong>Location:</strong> {event.location}
            </p>
            <p className="meta">
              <strong>Date & Time:</strong> {new Date(event.eventDate).toLocaleString()}
            </p>
            <p className="meta">
              <strong>Attendance:</strong> {event.rsvpCount} / {event.capacity} seats taken
            </p>
            {event.organizer && (
              <p className="meta">
                <strong>Organizer:</strong> {event.organizer.name}
              </p>
            )}
          </div>

          <div className="capacity-track" aria-hidden="true">
            <div
              className={`capacity-fill${event.rsvpCount >= event.capacity ? " capacity-fill-full" : ""}`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>

          <div className="card-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
