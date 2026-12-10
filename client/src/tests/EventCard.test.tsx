import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EventCard } from "../components/EventCard";
import type { CampusEvent } from "../types/event";

const sampleEvent: CampusEvent = {
  id: 1,
  title: "Robotics Demo Day",
  description: "Autonomous rover showcase",
  category: "Tech",
  location: "Atrium",
  eventDate: "2099-05-10T10:00:00.000Z",
  capacity: 2,
  rsvpCount: 1,
  hasRsvped: false,
  organizerId: 10,
  organizer: { id: 10, name: "Tech Club" },
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("EventCard", () => {
  it("hides Edit/Delete for non-owners and calls onRsvp when RSVP is clicked", async () => {
    const user = userEvent.setup();
    const onRsvp = vi.fn();

    render(
      <EventCard
        event={sampleEvent}
        currentUserId={99}
        onViewDetails={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onRsvp={onRsvp}
        onCancelRsvp={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    expect(screen.getByText("Seats: 1 / 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "RSVP" }));
    expect(onRsvp).toHaveBeenCalledWith(1);
  });

  it("disables RSVP button as Full when capacity is reached and shows owner actions to owner", () => {
    render(
      <EventCard
        event={{ ...sampleEvent, rsvpCount: 2, hasRsvped: false }}
        currentUserId={10}
        onViewDetails={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onRsvp={vi.fn()}
        onCancelRsvp={vi.fn()}
      />
    );

    const fullButton = screen.getByRole("button", { name: "Full" });
    expect(fullButton).toBeDisabled();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
});

