import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EventStatsBar } from "../components/generated/EventStatsBar";
import type { CampusEvent } from "../types/event";

const futureIso = "2099-08-01T10:00:00.000Z";
const pastIso = "2020-01-01T10:00:00.000Z";

const events: CampusEvent[] = [
  {
    id: 1,
    title: "Upcoming Event",
    description: "Future",
    category: "Tech",
    location: "Lab 1",
    eventDate: futureIso,
    capacity: 10,
    rsvpCount: 3,
    hasRsvped: true,
    organizerId: 1,
    createdAt: pastIso,
    updatedAt: pastIso,
  },
  {
    id: 2,
    title: "Past Event",
    description: "Past",
    category: "Music",
    location: "Hall B",
    eventDate: pastIso,
    capacity: 20,
    rsvpCount: 20,
    hasRsvped: false,
    organizerId: 2,
    createdAt: pastIso,
    updatedAt: pastIso,
  },
];

describe("EventStatsBar", () => {
  it("computes total, upcoming, open seats, and user RSVPs from live events", () => {
    render(<EventStatsBar events={events} isAuthenticated={true} />);

    expect(screen.getByText("Matching Events").nextSibling).toHaveTextContent("2");
    expect(screen.getByText("Upcoming").nextSibling).toHaveTextContent("1");
    expect(screen.getByText("Open Seats").nextSibling).toHaveTextContent("7");
    expect(screen.getByText("Your RSVPs").nextSibling).toHaveTextContent("1");
  });
});

