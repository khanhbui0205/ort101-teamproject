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

export async function fetchEvents(): Promise<CampusEvent[]> {
  const res = await fetch(BASE_URL);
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

