import { useCallback, useEffect, useState } from "react";
import * as eventsApi from "../api/events-api";
import * as ticketsApi from "../api/tickets-api";
import { AuthPanel } from "../components/AuthPanel";
import { BookingModal } from "../components/BookingModal";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import { TicketDetailModal } from "../components/TicketDetailModal";
import type { AuthResponse, AuthUser } from "../types/auth";
import type { CampusEvent } from "../types/event";
import type { BookTicketsPayload, EventTicket } from "../types/ticket";
import { getCategoryBadgeClass, getEventCoverUrl } from "../utils/event-visuals";

interface EventDetailPageProps {
  eventId: number;
  token: string | null;
  user: AuthUser | null;
  onAuthSuccess: (auth: AuthResponse) => void;
  onLogout: () => void;
  onNavigate: (path: string) => void;
}

export function EventDetailPage({
  eventId,
  token,
  user,
  onAuthSuccess,
  onLogout,
  onNavigate,
}: EventDetailPageProps) {
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [myTickets, setMyTickets] = useState<EventTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<EventTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError(null);
    setImgFailed(false);
    try {
      const [eventData, ticketData] = await Promise.all([
        eventsApi.fetchEventById(eventId, token),
        token ? ticketsApi.fetchEventTickets(eventId, token) : Promise.resolve([]),
      ]);
      setEvent(eventData);
      setMyTickets(ticketData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load event details");
    } finally {
      setLoading(false);
    }
  }, [eventId, token]);

  useEffect(() => {
    void loadEvent();
  }, [loadEvent]);

  async function handleBookTickets(payload: BookTicketsPayload) {
    if (!token || !event) return;
    setBookingBusy(true);
    setBookingError(null);
    try {
      const result = await ticketsApi.bookTickets(event.id, payload, token);
      setEvent((prev) =>
        prev ? { ...prev, rsvpCount: result.rsvpCount, hasRsvped: result.hasRsvped } : prev
      );
      setMyTickets((prev) => [...result.tickets, ...prev]);
      setBookingModalOpen(false);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : "Failed to book tickets");
    } finally {
      setBookingBusy(false);
    }
  }

  async function handleCancelTicket(ticketId: number) {
    if (!token || !event) return;
    setError(null);
    try {
      await ticketsApi.cancelTicket(ticketId, token);
      setMyTickets((prev) => prev.filter((t) => t.id !== ticketId));
      setEvent((prev) =>
        prev ? { ...prev, rsvpCount: Math.max(0, prev.rsvpCount - 1) } : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel ticket");
    }
  }

  async function handleDelete() {
    if (!token || !event) return;
    try {
      await eventsApi.deleteEvent(event.id, token);
      onNavigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  const coverUrl = event
    ? getEventCoverUrl(event.category, event.id, event.imageUrl)
    : "/images/hero-campus.jpg";
  const remainingSeats = event ? Math.max(0, event.capacity - event.rsvpCount) : 0;
  const isFull = event ? event.rsvpCount >= event.capacity : false;
  const fillPercent = event
    ? Math.min(100, Math.round((event.rsvpCount / Math.max(1, event.capacity)) * 100))
    : 0;
  const isOwner = Boolean(user && event && event.organizerId === user.id);

  return (
    <div className="page-shell">
      <header
        className="hero-section hero-compact"
        style={
          !imgFailed && event
            ? {
                backgroundImage: `var(--gradient-hero-overlay), url("${coverUrl}")`,
              }
            : undefined
        }
      >
        <div className="hero-inner">
          <Navbar
            currentPath={`/events/${eventId}`}
            user={user}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />

          <div className="hero-content">
            {event && (
              <div style={{ marginBottom: "0.75rem" }}>
                <span className={getCategoryBadgeClass(event.category)}>{event.category}</span>
              </div>
            )}
            <h1>{event ? event.title : loading ? "Loading Event..." : "Event Not Found"}</h1>
            <div className="hero-breadcrumb" aria-label="Breadcrumb">
              <span>CAMPUSHUB</span>
              <span className="hero-breadcrumb-sep">&rsaquo;</span>
              <span>EVENTS</span>
              {event && (
                <>
                  <span className="hero-breadcrumb-sep">&rsaquo;</span>
                  <span>#{event.id}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="content-sheet">
        <div className="container">
          <div style={{ marginBottom: "1.5rem" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("/")}
            >
              &larr; Back to Events Dashboard
            </button>
          </div>

          {error && (
            <p className="error-banner" role="alert">
              {error}
            </p>
          )}

          {loading ? (
            <div className="skeleton-card">
              <div className="skeleton-media" />
              <div className="skeleton-lines">
                <div className="skeleton-line short" />
                <div className="skeleton-line medium" />
              </div>
            </div>
          ) : !event ? (
            <div className="empty-state">
              <p>We could not find this campus event.</p>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate("/")}>
                Return to Dashboard
              </button>
            </div>
          ) : (
            <div className="detail-layout">
              <div className="detail-main">
                <div className="detail-cover-frame">
                  {!imgFailed && (
                    <img
                      src={coverUrl}
                      alt={`${event.title} cover`}
                      onError={() => setImgFailed(true)}
                    />
                  )}
                </div>

                <section className="card detail-about-card">
                  <h2>About This Event</h2>
                  <p className="detail-description">{event.description}</p>

                  <div className="modal-meta-grid">
                    <p className="meta">
                      <strong>Location:</strong> {event.location}
                    </p>
                    <p className="meta">
                      <strong>Date & Time:</strong> {new Date(event.eventDate).toLocaleString()}
                    </p>
                    <p className="meta">
                      <strong>Capacity:</strong> {event.rsvpCount} / {event.capacity} seats taken
                    </p>
                    {event.organizer && (
                      <p className="meta">
                        <strong>Organizer:</strong> {event.organizer.name}
                      </p>
                    )}
                  </div>

                  {isOwner && (
                    <div className="card-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => onNavigate(`/events/${event.id}/edit`)}
                      >
                        Edit Event
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => void handleDelete()}
                      >
                        Delete Event
                      </button>
                    </div>
                  )}
                </section>
              </div>

              <aside className="detail-sidebar" aria-label="Ticket booking">
                <section className="card ticket-box">
                  <div className="ticket-box-header">
                    <span className="badge badge-tech">Campus Pass</span>
                    <span className="ticket-price">Free Entry</span>
                  </div>

                  <h3>Reserve Your Tickets</h3>
                  <p className="ticket-sub">
                    {isFull
                      ? "All seats for this event are currently booked."
                      : `${remainingSeats} of ${event.capacity} seats still available`}
                  </p>

                  <div className="capacity-block" style={{ borderTop: "none", paddingTop: 0 }}>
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

                  {!user ? (
                    <div className="ticket-auth-prompt">
                      <p className="meta" style={{ marginBottom: "0.75rem" }}>
                        Sign in to book tickets and receive your individual QR e-passes.
                      </p>
                      <AuthPanel
                        user={null}
                        onAuthSuccess={onAuthSuccess}
                        onLogout={onLogout}
                      />
                    </div>
                  ) : (
                    <>
                      <div className="ticket-cta-wrap">
                        <button
                          type="button"
                          className="btn btn-primary ticket-book-btn"
                          disabled={isFull}
                          onClick={() => {
                            setBookingError(null);
                            setBookingModalOpen(true);
                          }}
                        >
                          {isFull
                            ? "Sold Out / Full"
                            : myTickets.length > 0
                              ? "Book More Tickets"
                              : "Book Ticket Now"}
                        </button>
                      </div>

                      {myTickets.length > 0 && (
                        <div className="booked-tickets-stack">
                          <div className="booked-tickets-header">
                            <strong>Your Booked Tickets ({myTickets.length})</strong>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => onNavigate("/tickets")}
                            >
                              All Tickets
                            </button>
                          </div>

                          {myTickets.map((ticket) => (
                            <div key={ticket.id} className="e-ticket-pass">
                              <div className="e-ticket-top">
                                <span className="e-ticket-status">Confirmed Pass</span>
                                <span className="e-ticket-code">{ticket.ticketCode}</span>
                              </div>
                              <p className="e-ticket-holder">
                                <strong>{ticket.attendeeName}</strong> ({ticket.attendeeEmail})
                              </p>
                              <div className="card-actions" style={{ marginTop: "0.75rem" }}>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => setSelectedTicket(ticket)}
                                >
                                  View QR Ticket
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => void handleCancelTicket(ticket.id)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </section>
              </aside>
            </div>
          )}
        </div>
      </main>

      {event && user && (
        <BookingModal
          open={bookingModalOpen}
          event={event}
          user={user}
          remainingSeats={remainingSeats}
          submitting={bookingBusy}
          error={bookingError}
          onClose={() => setBookingModalOpen(false)}
          onSubmit={handleBookTickets}
        />
      )}

      <TicketDetailModal
        ticket={selectedTicket}
        event={event}
        onClose={() => setSelectedTicket(null)}
      />

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
