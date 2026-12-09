import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

export async function resetDatabase() {
  await prisma.rsvp.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export async function registerAndGetToken(name: string, email: string, password = "password123") {
  const res = await request(app).post("/api/auth/register").send({ name, email, password });
  if (res.status !== 201) {
    throw new Error(`Failed to register test user: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body as { token: string; user: { id: number; email: string; name: string } };
}
