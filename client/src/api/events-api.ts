import { API_BASE_URL } from "./base";
import type { CampusEvent, EventPayload } from "../types/event";

const BASE_URL = `${API_BASE_URL}/api/events`;

export type EventScope = "all" | "mine" | "rsvped";

export interface EventFilterParams {
  q?: string;
  category?: string;
  upcoming?: boolean;
  scope?: EventScope;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchEvents(
  filters: EventFilterParams = {},
  token: string | null = null
): Promise<CampusEvent[]> {
  const params = new URLSearchParams();
  if (filters.q?.trim()) {
    params.set("q", filters.q.trim());
  }
  if (filters.category) {
    params.set("category", filters.category);
  }
  if (filters.upcoming) {
    params.set("upcoming", "true");
  }
  if (filters.scope && filters.scope !== "all") {
    params.set("scope", filters.scope);
  }
  const qs = params.toString();
  const res = await fetch(qs ? `${BASE_URL}?${qs}` : BASE_URL, {
    headers: authHeaders(token),
  });
  return handleResponse<CampusEvent[]>(res);
}

export async function fetchEventById(
  id: number,
  token: string | null = null
): Promise<CampusEvent> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    headers: authHeaders(token),
  });
  return handleResponse<CampusEvent>(res);
}

export async function createEvent(payload: EventPayload, token: string): Promise<CampusEvent> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return handleResponse<CampusEvent>(res);
}

export async function updateEvent(
  id: number,
  payload: Partial<EventPayload>,
  token: string
): Promise<CampusEvent> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return handleResponse<CampusEvent>(res);
}

export async function deleteEvent(id: number, token: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handleResponse<void>(res);
}

export interface RsvpSummary {
  eventId: number;
  rsvpCount: number;
  hasRsvped: boolean;
}

export async function rsvpEvent(id: number, token: string): Promise<RsvpSummary> {
  const res = await fetch(`${BASE_URL}/${id}/rsvp`, {
    method: "POST",
    headers: authHeaders(token),
  });
  return handleResponse<RsvpSummary>(res);
}

export async function cancelRsvp(id: number, token: string): Promise<RsvpSummary> {
  const res = await fetch(`${BASE_URL}/${id}/rsvp`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handleResponse<RsvpSummary>(res);
}
