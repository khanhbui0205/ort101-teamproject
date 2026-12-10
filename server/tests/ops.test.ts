import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { validateEnv } from "../src/config/env";

describe("Operations, Health & Env Validation (Session 9)", () => {
  it("GET /health returns 200 { status: ok, db: ok } and X-Request-Id header", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", db: "ok" });
    expect(typeof res.headers["x-request-id"]).toBe("string");
  });

  it("validateEnv fails fast when required production env vars are missing", () => {
    expect(() => validateEnv({ NODE_ENV: "production" })).toThrow(
      /Missing required production environment variables: DATABASE_URL, JWT_SECRET, CORS_ORIGIN/
    );
  });

  it("validateEnv passes when all required production env vars are set", () => {
    expect(() =>
      validateEnv({
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://user:pass@host:5432/db",
        JWT_SECRET: "prod-secret",
        CORS_ORIGIN: "https://campus-event-hub.vercel.app",
      })
    ).not.toThrow();
  });

  it("blocks disallowed CORS origins", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "https://evil-site.example");

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/CORS/i);
  });
});

