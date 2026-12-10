import type { CampusEvent } from "../types/event";

function formatIcsDate(iso: string): string {
  const date = new Date(iso);
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function buildEventIcs(event: CampusEvent): string {
  const start = formatIcsDate(event.eventDate);
  const endDate = new Date(new Date(event.eventDate).getTime() + 2 * 60 * 60 * 1000);
  const end = formatIcsDate(endDate.toISOString());

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Campus Event Hub//EN",
    "BEGIN:VEVENT",
    `UID:campus-event-${event.id}@campuseventhub.local`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

