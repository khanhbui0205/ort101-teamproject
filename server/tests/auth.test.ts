import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { resetDatabase } from "./helpers";

describe("Auth API (/api/auth)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("registers a new user, returns JWT, and never exposes passwordHash", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Minh Anh",
      email: "minhanh@campus.edu",
      password: "securePassword123",
    });

    expect(res.status).toBe(201);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      name: "Minh Anh",
      email: "minhanh@campus.edu",
    });
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  it("returns 409 when registering with an already used email", async () => {
    await request(app).post("/api/auth/register").send({
      name: "User One",
      email: "dup@campus.edu",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/register").send({
      name: "User Two",
      email: "DUP@campus.edu",
      password: "password123",
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it("returns 400 when password is shorter than 6 characters", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Short Pass",
      email: "short@campus.edu",
      password: "123",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/at least 6 characters/i);
  });

  it("returns 401 when logging in with wrong password", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Valid User",
      email: "valid@campus.edu",
      password: "correctPassword",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "valid@campus.edu",
      password: "wrongPassword",
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid email or password/i);
  });

  it("returns current user on GET /api/auth/me with valid token and 401 without token", async () => {
    const unauth = await request(app).get("/api/auth/me");
    expect(unauth.status).toBe(401);

    const register = await request(app).post("/api/auth/register").send({
      name: "Auth Me User",
      email: "me@campus.edu",
      password: "password123",
    });

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${register.body.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user).toEqual({
      id: register.body.user.id,
      name: "Auth Me User",
      email: "me@campus.edu",
    });
  });
});

