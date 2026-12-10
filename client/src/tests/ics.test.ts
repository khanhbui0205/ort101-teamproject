import { describe, expect, it } from "vitest";
import { buildEventIcs } from "../utils/ics";
import type { CampusEvent } from "../types/event";

describe("buildEventIcs", () => {
  it("escapes commas/semicolons and formats UTC start/end timestamps", () => {
    const event: CampusEvent = {
      id: 42,
      title: "AI, Robotics; Expo",
      description: "Line 1\nLine 2",
      category: "Tech",
      location: "Hall A, Floor 2",
      eventDate: "2026-12-20T14:00:00.000Z",
      capacity: 50,
      rsvpCount: 10,
      hasRsvped: true,
      organizerId: 1,
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    };

    const ics = buildEventIcs(event);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART:20261220T140000Z");
    expect(ics).toContain("DTEND:20261220T160000Z");
    expect(ics).toContain("SUMMARY:AI\\, Robotics\\; Expo");
    expect(ics).toContain("DESCRIPTION:Line 1\\nLine 2");
    expect(ics).toContain("LOCATION:Hall A\\, Floor 2");
  });
});

