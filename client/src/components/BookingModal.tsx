import { FormEvent, useEffect, useState } from "react";
import type { AuthUser } from "../types/auth";
import type { CampusEvent } from "../types/event";
import type { BookTicketsPayload } from "../types/ticket";

interface BookingModalProps {
  open: boolean;
  event: CampusEvent;
  user: AuthUser;
  remainingSeats: number;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: BookTicketsPayload) => Promise<void>;
}

export function BookingModal({
  open,
  event,
  user,
  remainingSeats,
  submitting,
  error,
  onClose,
  onSubmit,
}: BookingModalProps) {
  const [attendeeName, setAttendeeName] = useState(user.name);
  const [attendeeEmail, setAttendeeEmail] = useState(user.email);
  const [quantity, setQuantity] = useState(1);
  const [localError, setLocalError] = useState<string | null>(null);

  const maxQuantity = Math.max(1, Math.min(10, remainingSeats));

  useEffect(() => {
    if (open) {
      setAttendeeName(user.name);
      setAttendeeEmail(user.email);
      setQuantity(1);
      setLocalError(null);
    }
  }, [open, user.name, user.email]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);

    if (!attendeeName.trim()) {
      setLocalError("Please enter attendee name.");
      return;
    }
    if (!attendeeEmail.trim()) {
      setLocalError("Please enter attendee email.");
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) {
      setLocalError(`Quantity must be between 1 and ${maxQuantity}.`);
      return;
    }

    await onSubmit({
      attendeeName: attendeeName.trim(),
      attendeeEmail: attendeeEmail.trim(),
      quantity,
    });
  }

  const displayError = localError || error;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card modal-card booking-modal-card">
        <div className="booking-modal-header">
          <div>
            <span className="badge badge-tech">Ticket Booking</span>
            <h2 id="booking-modal-title">{event.title}</h2>
            <p className="meta">
              {new Date(event.eventDate).toLocaleString()} &bull; {event.location}
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="booking-modal-form" onSubmit={handleSubmit}>
          {displayError && (
            <p className="error-banner" role="alert">
              {displayError}
            </p>
          )}

          <div className="field">
            <label htmlFor="booking-name">Full Name</label>
            <input
              id="booking-name"
              type="text"
              value={attendeeName}
              onChange={(e) => setAttendeeName(e.target.value)}
              placeholder="e.g. Minh Anh"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="booking-email">Email Address</label>
            <input
              id="booking-email"
              type="email"
              value={attendeeEmail}
              onChange={(e) => setAttendeeEmail(e.target.value)}
              placeholder="student@campus.edu"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="booking-quantity">
              Number of Tickets (Max {maxQuantity} available)
            </label>
            <div className="quantity-stepper">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Decrease ticket quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <input
                id="booking-quantity"
                type="number"
                min={1}
                max={maxQuantity}
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    setQuantity(Math.max(1, Math.min(maxQuantity, Math.trunc(val))));
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Increase ticket quantity"
                disabled={quantity >= maxQuantity}
                onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
              >
                +
              </button>
            </div>
          </div>

          <div className="booking-summary-bar">
            <span>
              Generating <strong>{quantity}</strong> unique e-ticket{quantity > 1 ? "s" : ""} with individual QR codes
            </span>
            <span className="ticket-price">Free</span>
          </div>

          <div className="card-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? "Confirming..."
                : `Confirm ${quantity} Ticket${quantity > 1 ? "s" : ""}`}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

