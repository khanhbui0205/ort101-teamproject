import { API_BASE_URL } from "./base";
import type { BookTicketsPayload, BookTicketsResponse, EventTicket } from "../types/ticket";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function bookTickets(
  eventId: number,
  payload: BookTicketsPayload,
  token: string
): Promise<BookTicketsResponse> {
  const res = await fetch(`${API_BASE_URL}/api/events/${eventId}/tickets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleResponse<BookTicketsResponse>(res);
}

export async function fetchEventTickets(
  eventId: number,
  token: string
): Promise<EventTicket[]> {
  const res = await fetch(`${API_BASE_URL}/api/events/${eventId}/tickets`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<EventTicket[]>(res);
}

export async function fetchMyTickets(token: string): Promise<EventTicket[]> {
  const res = await fetch(`${API_BASE_URL}/api/tickets`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<EventTicket[]>(res);
}

export async function cancelTicket(
  ticketId: number,
  token: string
): Promise<{ ticketId: number; eventId: number }> {
  const res = await fetch(`${API_BASE_URL}/api/tickets/${ticketId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<{ ticketId: number; eventId: number }>(res);
}

