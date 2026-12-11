import { useEffect, useState } from "react";
import * as eventsApi from "../api/events-api";
import { EventForm } from "../components/EventForm";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import type { AuthUser } from "../types/auth";
import type { CampusEvent, EventPayload } from "../types/event";

interface CreateEventPageProps {
  token: string | null;
  user: AuthUser | null;
  editEventId?: number | null;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export function CreateEventPage({
  token,
  user,
  editEventId = null,
  onNavigate,
  onLogout,
}: CreateEventPageProps) {
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(Boolean(editEventId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editEventId) {
      setEditingEvent(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    eventsApi
      .fetchEventById(editEventId, token)
      .then((ev) => {
        if (!cancelled) setEditingEvent(ev);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load event for editing");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editEventId, token]);

  async function handleSave(payload: EventPayload) {
    if (!token) {
      throw new Error("Please sign in to create or edit events");
    }
    if (editingEvent) {
      const updated = await eventsApi.updateEvent(editingEvent.id, payload, token);
      onNavigate(`/events/${updated.id}`);
    } else {
      const created = await eventsApi.createEvent(payload, token);
      onNavigate(`/events/${created.id}`);
    }
  }

  return (
    <div className="page-shell">
      <header className="hero-section hero-compact">
        <div className="hero-inner">
          <Navbar
            currentPath={editEventId ? `/events/${editEventId}/edit` : "/create"}
            user={user}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />
          <div className="hero-content">
            <h1>{editEventId ? "Edit Campus Event" : "Create Campus Event"}</h1>
            <div className="hero-breadcrumb" aria-label="Breadcrumb">
              <span>CAMPUSHUB</span>
              <span className="hero-breadcrumb-sep">&rsaquo;</span>
              <span>{editEventId ? "EDIT EVENT" : "CREATE EVENT"}</span>
            </div>
            <p className="subtitle">
              Publish workshops, club meetups, concerts, and summits with custom cover photography.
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
              <p>Please sign in to create or manage campus events.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("/auth")}
              >
                Sign In to Continue
              </button>
            </div>
          ) : loading ? (
            <div className="card">
              <p>Loading event editor...</p>
            </div>
          ) : (
            <EventForm
              editingEvent={editingEvent}
              token={token}
              onSubmit={handleSave}
              onCancelEdit={() =>
                onNavigate(editingEvent ? `/events/${editingEvent.id}` : "/")
              }
            />
          )}
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}

