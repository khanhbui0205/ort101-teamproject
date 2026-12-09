import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EventForm } from "../components/EventForm";

describe("EventForm", () => {
  it("shows 'Title is required' and blocks submission when title is empty", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<EventForm editingEvent={null} onSubmit={onSubmit} onCancelEdit={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Create Event" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

