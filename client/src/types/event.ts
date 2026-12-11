export const EVENT_CATEGORIES = ["Tech", "Music", "Sports", "Volunteer", "Academic"] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface EventOrganizer {
  id: number;
  name: string;
}

export interface CampusEvent {
  id: number;
  title: string;
  description: string;
  category: EventCategory;
  location: string;
  eventDate: string;
  capacity: number;
  imageUrl?: string | null;
  rsvpCount: number;
  hasRsvped: boolean;
  organizerId: number;
  organizer?: EventOrganizer;
  createdAt: string;
  updatedAt: string;
}

export interface EventPayload {
  title: string;
  description: string;
  category: EventCategory;
  location: string;
  eventDate: string;
  capacity: number;
  imageUrl?: string | null;
}
