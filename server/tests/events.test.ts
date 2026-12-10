import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { registerAndGetToken, resetDatabase } from "./helpers";

describe("Events API (/api/events)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("returns 401 when creating an event without authentication", async () => {
    const res = await request(app).post("/api/events").send({
      title: "Unauth Event",
      description: "Test",
      category: "Tech",
      location: "Hall A",
      eventDate: "2026-12-20T10:00:00.000Z",
      capacity: 10,
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/authentication required/i);
  });

  it("returns 400 when title is empty", async () => {
    const { token } = await registerAndGetToken("Organizer", "org@campus.edu");
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "   ",
        description: "Missing title",
        category: "Tech",
        location: "Room 101",
        eventDate: "2026-12-20T10:00:00.000Z",
        capacity: 10,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  it("creates an event and filters case-insensitively by keyword, category, and upcoming", async () => {
    const { token } = await registerAndGetToken("Organizer", "org@campus.edu");

    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Future AI Workshop",
        description: "Build agents",
        category: "Tech",
        location: "Lab 202",
        eventDate: "2099-05-01T09:00:00.000Z",
        capacity: 30,
      });

    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Past Acoustic Night",
        description: "Live music",
        category: "Music",
        location: "Courtyard",
        eventDate: "2020-01-10T18:00:00.000Z",
        capacity: 50,
      });

    const filtered = await request(app).get("/api/events?q=ai&category=Tech&upcoming=true");
    expect(filtered.status).toBe(200);
    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0]).toMatchObject({
      title: "Future AI Workshop",
      category: "Tech",
      rsvpCount: 0,
    });
  });

  it("enforces organizer-only edit and delete (403 for other users, 204 for owner)", async () => {
    const owner = await registerAndGetToken("Owner", "owner@campus.edu");
    const other = await registerAndGetToken("Other", "other@campus.edu");

    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({
        title: "Club Kickoff",
        description: "Semester kickoff",
        category: "Academic",
        location: "Main Hall",
        eventDate: "2099-06-01T10:00:00.000Z",
        capacity: 40,
      });
    const eventId = created.body.id as number;

    const forbiddenEdit = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${other.token}`)
      .send({ title: "Hijacked Title" });
    expect(forbiddenEdit.status).toBe(403);
    expect(forbiddenEdit.body.error).toMatch(/own events/i);

    const forbiddenDelete = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${other.token}`);
    expect(forbiddenDelete.status).toBe(403);

    const ownerDelete = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${owner.token}`);
    expect(ownerDelete.status).toBe(204);
  });

  it("supports scope=mine and scope=rsvped for signed-in users and rejects unauthenticated scope queries", async () => {
    const alice = await registerAndGetToken("Alice", "alice@campus.edu");
    const bob = await registerAndGetToken("Bob", "bob@campus.edu");

    const aliceEvent = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${alice.token}`)
      .send({
        title: "Alice Tech Talk",
        description: "Organized by Alice",
        category: "Tech",
        location: "Room 101",
        eventDate: "2099-07-01T10:00:00.000Z",
        capacity: 20,
      });

    const bobEvent = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${bob.token}`)
      .send({
        title: "Bob Music Jam",
        description: "Organized by Bob",
        category: "Music",
        location: "Stage",
        eventDate: "2099-07-02T18:00:00.000Z",
        capacity: 30,
      });

    await request(app)
      .post(`/api/events/${bobEvent.body.id}/rsvp`)
      .set("Authorization", `Bearer ${alice.token}`);

    const unauthMine = await request(app).get("/api/events?scope=mine");
    expect(unauthMine.status).toBe(401);

    const aliceMine = await request(app)
      .get("/api/events?scope=mine")
      .set("Authorization", `Bearer ${alice.token}`);
    expect(aliceMine.status).toBe(200);
    expect(aliceMine.body).toHaveLength(1);
    expect(aliceMine.body[0].id).toBe(aliceEvent.body.id);

    const aliceRsvped = await request(app)
      .get("/api/events?scope=rsvped")
      .set("Authorization", `Bearer ${alice.token}`);
    expect(aliceRsvped.status).toBe(200);
    expect(aliceRsvped.body).toHaveLength(1);
    expect(aliceRsvped.body[0].id).toBe(bobEvent.body.id);
  });
});

