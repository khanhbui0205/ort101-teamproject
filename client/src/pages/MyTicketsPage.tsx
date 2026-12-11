import { useCallback, useEffect, useState } from "react";
import * as ticketsApi from "../api/tickets-api";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import { TicketDetailModal } from "../components/TicketDetailModal";
import type { AuthUser } from "../types/auth";
import type { EventTicket } from "../types/ticket";
import { getCategoryBadgeClass, getEventCoverUrl } from "../utils/event-visuals";

interface MyTicketsPageProps {
  token: string | null;
  user: AuthUser | null;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export function MyTicketsPage({ token, user, onNavigate, onLogout }: MyTicketsPageProps) {
  const [tickets, setTickets] = useState<EventTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<EventTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    if (!token) {
      setTickets([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await ticketsApi.fetchMyTickets(token);
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ticket history");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  async function handleCancelTicket(ticketId: number) {
    if (!token) return;
    setBusyId(ticketId);
    setError(null);
    try {
      await ticketsApi.cancelTicket(ticketId, token);
      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel ticket");
    } finally {
      setBusyId(null);
    }
  }

  const now = Date.now();
  const upcomingTickets = tickets.filter(
    (t) => t.event && new Date(t.event.eventDate).getTime() >= now
  );
  const pastTickets = tickets.filter(
    (t) => !t.event || new Date(t.event.eventDate).getTime() < now
  );

  function renderTicketCard(ticket: EventTicket, isPast: boolean) {
    const event = ticket.event;
    if (!event) return null;
    const coverUrl = getEventCoverUrl(event.category, event.id, event.imageUrl);

    return (
      <article key={ticket.id} className="card ticket-history-card">
        <div
          className="ticket-history-thumb event-card-clickable"
          onClick={() => setSelectedTicket(ticket)}
        >
          <img src={coverUrl} alt={`${event.title} cover`} />
        </div>

        <div className="ticket-history-body">
          <div className="ticket-history-top">
            <span className={getCategoryBadgeClass(event.category)}>{event.category}</span>
            <span className={`ticket-status-pill${isPast ? " past" : ""}`}>
              {isPast ? "Attended / Past" : "Confirmed Pass"}
            </span>
          </div>

          <h3
            className="event-card-clickable"
            onClick={() => setSelectedTicket(ticket)}
          >
            {event.title}
          </h3>

          <div className="ticket-history-meta">
            <span>
              <strong>Ticket Code:</strong> <code>{ticket.ticketCode}</code>
            </span>
            <span>
              <strong>Attendee:</strong> {ticket.attendeeName} ({ticket.attendeeEmail})
            </span>
            <span>
              <strong>When:</strong> {new Date(event.eventDate).toLocaleString()}
            </span>
            <span>
              <strong>Where:</strong> {event.location}
            </span>
          </div>

          <div className="card-actions">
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
              onClick={() => onNavigate(`/events/${event.id}`)}
            >
              Event Page
            </button>
            {!isPast && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={busyId === ticket.id}
                onClick={() => void handleCancelTicket(ticket.id)}
              >
                {busyId === ticket.id ? "Cancelling..." : "Cancel"}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="page-shell">
      <header className="hero-section hero-compact">
        <div className="hero-inner">
          <Navbar
            currentPath="/tickets"
            user={user}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />
          <div className="hero-content">
            <h1>My Ticket History</h1>
            <div className="hero-breadcrumb" aria-label="Breadcrumb">
              <span>CAMPUSHUB</span>
              <span className="hero-breadcrumb-sep">&rsaquo;</span>
              <span>MY TICKETS</span>
            </div>
            <p className="subtitle">
              View each individual ticket code and scannable QR pass for your booked campus events.
            </p>
          </div>
        </div>
      </header>

      <main className="content-sheet">
        <div className="container">
          {error && (
            <p className="error-banner" role="alert">
              {error}
            </p>
          )}

          {!user ? (
            <div className="empty-state">
              <p>Sign in to view your booked event tickets and QR passes.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("/auth")}
              >
                Sign In
              </button>
            </div>
          ) : loading ? (
            <p>Loading your tickets...</p>
          ) : tickets.length === 0 ? (
            <div className="empty-state">
              <p>You haven&apos;t booked any event tickets yet.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("/")}
              >
                Explore Campus Events
              </button>
            </div>
          ) : (
            <div className="tickets-sections">
              <section aria-label="Upcoming tickets">
                <div className="section-header-row">
                  <h2>Upcoming Tickets ({upcomingTickets.length})</h2>
                </div>
                {upcomingTickets.length === 0 ? (
                  <p className="meta">No upcoming tickets booked.</p>
                ) : (
                  <div className="tickets-list">
                    {upcomingTickets.map((t) => renderTicketCard(t, false))}
                  </div>
                )}
              </section>

              {pastTickets.length > 0 && (
                <section aria-label="Past tickets" style={{ marginTop: "2.5rem" }}>
                  <div className="section-header-row">
                    <h2>Past Events ({pastTickets.length})</h2>
                  </div>
                  <div className="tickets-list">
                    {pastTickets.map((t) => renderTicketCard(t, true))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      <TicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
