import { useEffect } from "react";
import type { CampusEvent } from "../types/event";
import { buildEventIcs } from "../utils/ics";

interface EventDetailModalProps {
  event: CampusEvent | null;
  onClose: () => void;
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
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

  function handleDownloadIcs() {
    if (!event) return;
    const content = buildEventIcs(event);
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `event-${event.id}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title">
      <div className="card modal-card">
        <div className="event-card-header">
          <span className="badge">{event.category}</span>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
        <h2 id="detail-modal-title">{event.title}</h2>
        <p className="description">{event.description}</p>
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
        <div className="card-actions">
          <button type="button" className="btn btn-primary" onClick={handleDownloadIcs}>
            Export .ics
          </button>
        </div>
      </div>
    </div>
  );
}
