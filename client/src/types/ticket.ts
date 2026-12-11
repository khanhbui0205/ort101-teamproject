import type { CampusEvent } from "./event";

export interface EventTicket {
  id: number;
  ticketCode: string;
  attendeeName: string;
  attendeeEmail: string;
  eventId: number;
  userId: number;
  createdAt: string;
  event?: CampusEvent;
}

export interface BookTicketsPayload {
  attendeeName: string;
  attendeeEmail: string;
  quantity: number;
}

export interface BookTicketsResponse {
  eventId: number;
  rsvpCount: number;
  hasRsvped: boolean;
  tickets: EventTicket[];
}

