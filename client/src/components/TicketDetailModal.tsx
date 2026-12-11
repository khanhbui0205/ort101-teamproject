import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { CampusEvent } from "../types/event";
import type { EventTicket } from "../types/ticket";

interface TicketDetailModalProps {
  ticket: EventTicket | null;
  event?: CampusEvent | null;
  onClose: () => void;
}

export function TicketDetailModal({ ticket, event, onClose }: TicketDetailModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    if (!ticket) return;
    let cancelled = false;
    const qrPayload = JSON.stringify({
      ticketCode: ticket.ticketCode,
      eventId: ticket.eventId,
      attendeeName: ticket.attendeeName,
      attendeeEmail: ticket.attendeeEmail,
    });
    QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 2,
      color: {
        dark: "#0b0e2a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [ticket]);

  useEffect(() => {
    if (!ticket) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [ticket, onClose]);

  if (!ticket) return null;

  const targetEvent = event ?? ticket.event;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card modal-card ticket-detail-modal">
        <div className="ticket-detail-banner">
          <div>
            <span className="e-ticket-status">Official Campus E-Pass</span>
            <h2 id="ticket-detail-modal-title">
              {targetEvent ? targetEvent.title : `Event #${ticket.eventId}`}
            </h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="ticket-detail-body">
          <div className="ticket-qr-frame">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR code for ticket ${ticket.ticketCode}`}
                width={200}
                height={200}
              />
            ) : (
              <div className="ticket-qr-placeholder">Generating QR...</div>
            )}
            <code className="ticket-qr-code-label">{ticket.ticketCode}</code>
          </div>

          <div className="modal-meta-grid">
            <p className="meta">
              <strong>Attendee:</strong> {ticket.attendeeName}
            </p>
            <p className="meta">
              <strong>Email:</strong> {ticket.attendeeEmail}
            </p>
            {targetEvent && (
              <>
                <p className="meta">
                  <strong>Location:</strong> {targetEvent.location}
                </p>
                <p className="meta">
                  <strong>Date & Time:</strong>{" "}
                  {new Date(targetEvent.eventDate).toLocaleString()}
                </p>
              </>
            )}
            <p className="meta">
              <strong>Booked At:</strong> {new Date(ticket.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

