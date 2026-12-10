import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EventFilters } from "../components/EventFilters";

describe("EventFilters", () => {
  it("shows scope tabs only when authenticated and invokes onScopeChange", async () => {
    const user = userEvent.setup();
    const onScopeChange = vi.fn();

    const { rerender } = render(
      <EventFilters
        search=""
        category=""
        upcomingOnly={false}
        scope="all"
        isAuthenticated={false}
        onSearchChange={vi.fn()}
        onCategoryChange={vi.fn()}
        onUpcomingChange={vi.fn()}
        onScopeChange={onScopeChange}
        onClear={vi.fn()}
      />
    );

    expect(screen.queryByRole("tab", { name: "My Events" })).not.toBeInTheDocument();

    rerender(
      <EventFilters
        search=""
        category=""
        upcomingOnly={false}
        scope="all"
        isAuthenticated={true}
        onSearchChange={vi.fn()}
        onCategoryChange={vi.fn()}
        onUpcomingChange={vi.fn()}
        onScopeChange={onScopeChange}
        onClear={vi.fn()}
      />
    );

    await user.click(screen.getByRole("tab", { name: "My RSVPs" }));
    expect(onScopeChange).toHaveBeenCalledWith("rsvped");
  });
});

