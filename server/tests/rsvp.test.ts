import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { registerAndGetToken, resetDatabase } from "./helpers";

describe("US-04: Event RSVP & Capacity Limit", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  async function createSampleEvent(token: string, capacity = 2) {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "AI Study Jam",
        description: "Hands-on coding session",
        category: "Tech",
        location: "Room B102",
        eventDate: "2026-12-20T14:00:00.000Z",
        capacity,
      });
    expect(res.status).toBe(201);
    return res.body as { id: number; capacity: number };
  }

  it("returns 401 when an unauthenticated user tries to RSVP", async () => {
    const organizer = await registerAndGetToken("Organizer", "org@campus.edu");
    const event = await createSampleEvent(organizer.token);

    const res = await request(app).post(`/api/events/${event.id}/rsvp`);
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/authentication required/i);
  });

  it("reserves a seat and increments rsvpCount", async () => {
    const organizer = await registerAndGetToken("Organizer", "org@campus.edu");
    const student = await registerAndGetToken("Student", "student@campus.edu");
    const event = await createSampleEvent(organizer.token, 5);

    const rsvpRes = await request(app)
      .post(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student.token}`);

    expect(rsvpRes.status).toBe(201);
    expect(rsvpRes.body).toMatchObject({ eventId: event.id, rsvpCount: 1, hasRsvped: true });

    const listRes = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${student.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body[0]).toMatchObject({ id: event.id, rsvpCount: 1, hasRsvped: true });
  });

  it("returns 409 when the same user RSVPs twice", async () => {
    const organizer = await registerAndGetToken("Organizer", "org@campus.edu");
    const student = await registerAndGetToken("Student", "student@campus.edu");
    const event = await createSampleEvent(organizer.token, 5);

    const first = await request(app)
      .post(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student.token}`);
    expect(first.status).toBe(201);

    const second = await request(app)
      .post(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student.token}`);
    expect(second.status).toBe(409);
    expect(second.body.error).toMatch(/already rsvped/i);
  });

  it("returns 409 when event is at full capacity", async () => {
    const organizer = await registerAndGetToken("Organizer", "org@campus.edu");
    const student1 = await registerAndGetToken("Student 1", "s1@campus.edu");
    const student2 = await registerAndGetToken("Student 2", "s2@campus.edu");
    const event = await createSampleEvent(organizer.token, 1);

    const first = await request(app)
      .post(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student1.token}`);
    expect(first.status).toBe(201);

    const second = await request(app)
      .post(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student2.token}`);
    expect(second.status).toBe(409);
    expect(second.body.error).toMatch(/full capacity/i);
  });

  it("cancels an existing RSVP and decrements rsvpCount", async () => {
    const organizer = await registerAndGetToken("Organizer", "org@campus.edu");
    const student = await registerAndGetToken("Student", "student@campus.edu");
    const event = await createSampleEvent(organizer.token, 3);

    await request(app)
      .post(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student.token}`);

    const cancelRes = await request(app)
      .delete(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student.token}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body).toMatchObject({ eventId: event.id, rsvpCount: 0, hasRsvped: false });
  });

  it("returns 404 when cancelling an RSVP that does not exist", async () => {
    const organizer = await registerAndGetToken("Organizer", "org@campus.edu");
    const student = await registerAndGetToken("Student", "student@campus.edu");
    const event = await createSampleEvent(organizer.token, 3);

    const cancelRes = await request(app)
      .delete(`/api/events/${event.id}/rsvp`)
      .set("Authorization", `Bearer ${student.token}`);

    expect(cancelRes.status).toBe(404);
    expect(cancelRes.body.error).toMatch(/rsvp not found/i);
  });
});

