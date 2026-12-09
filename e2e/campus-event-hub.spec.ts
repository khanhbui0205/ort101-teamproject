import { expect, test } from "@playwright/test";

test("student signs up, creates an event, RSVPs, cancels RSVP, and deletes the event", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Campus Event Hub" })).toBeVisible();

  await page.getByRole("tab", { name: "Sign Up" }).click();
  await page.getByLabel("Full Name").fill("E2E Student");
  await page.getByLabel("Email").fill(`e2e-${Date.now()}@campus.edu`);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create Account" }).click();

  await expect(page.getByText(/Signed in as/i)).toBeVisible();

  await page.getByLabel("Title").fill("Playwright Campus Meetup");
  await page.getByLabel("Category", { exact: true }).selectOption("Tech");
  await page.getByLabel("Location").fill("Innovation Lab");
  await page.getByLabel("Date & Time").fill("2026-12-25T15:00");
  await page.getByLabel("Capacity").fill("2");
  await page.getByLabel("Description").fill("End-to-end verified event flow");
  await page.getByRole("button", { name: "Create Event" }).click();

  await expect(page.getByRole("heading", { name: "Playwright Campus Meetup" })).toBeVisible();
  await expect(page.getByText("Seats: 0 / 2")).toBeVisible();

  await page.getByRole("button", { name: "RSVP" }).click();
  await expect(page.getByText("Seats: 1 / 2")).toBeVisible();

  await page.getByRole("button", { name: "Cancel RSVP" }).click();
  await expect(page.getByText("Seats: 0 / 2")).toBeVisible();

  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("heading", { name: "Playwright Campus Meetup" })).not.toBeVisible();
});

