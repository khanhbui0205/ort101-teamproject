import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";
import { createRateLimiter } from "../src/middleware/rate-limit";

describe("Security Hardening (Session 7)", () => {
  it("sets Helmet security headers on API responses", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
  });

  it("rejects JWT tokens signed with alg=none", async () => {
    const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({ sub: 1, email: "attacker@campus.edu", name: "Attacker" })
    ).toString("base64url");
    const unsignedToken = `${header}.${payload}.`;

    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${unsignedToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/authentication required/i);
  });

  it("rejects passwords longer than 72 characters on registration", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Long Password User",
      email: "longpass@campus.edu",
      password: "a".repeat(73),
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/72 characters/i);
  });

  it("returns 429 Too Many Requests when rate limiter threshold is exceeded", async () => {
    const testApp = express();
    testApp.post("/login", createRateLimiter({ windowMs: 60_000, max: 2 }), (_req, res) => {
      res.json({ ok: true });
    });

    const first = await request(testApp).post("/login");
    const second = await request(testApp).post("/login");
    const third = await request(testApp).post("/login");

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(third.headers["retry-after"]).toBeDefined();
    expect(third.body.error).toMatch(/too many/i);
  });
});

