export const EVENT_CATEGORIES = ["Tech", "Music", "Sports", "Volunteer", "Academic"] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface CampusEvent {
  id: number;
  title: string;
  description: string;
  category: EventCategory;
  location: string;
  eventDate: string;
  capacity: number;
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
}

