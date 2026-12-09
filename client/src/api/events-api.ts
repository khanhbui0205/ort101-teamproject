import type { CampusEvent, EventPayload } from "../types/event";

const BASE_URL = "/api/events";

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

export interface EventFilterParams {
  q?: string;
  category?: string;
  upcoming?: boolean;
}

export async function fetchEvents(filters: EventFilterParams = {}): Promise<CampusEvent[]> {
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
  const qs = params.toString();
  const res = await fetch(qs ? `${BASE_URL}?${qs}` : BASE_URL);
  return handleResponse<CampusEvent[]>(res);
}

export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<CampusEvent>(res);
}

export async function updateEvent(id: number, payload: Partial<EventPayload>): Promise<CampusEvent> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<CampusEvent>(res);
}

export async function deleteEvent(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
  return handleResponse<void>(res);
}

