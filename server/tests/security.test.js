import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import { registerUser } from "./helpers/factories.js";

let client;
let freelancer;

beforeAll(async () => {
  await connectTestDb();
  client = await registerUser("client");
  freelancer = await registerUser("freelancer");
});
afterAll(disconnectTestDb);

const PROTECTED = [
  ["get", "/api/auth/me"],
  ["get", "/api/users/me"],
  ["put", "/api/users/me"],
  ["put", "/api/users/me/password"],
  ["post", "/api/projects"],
  ["get", "/api/projects/client/my-projects"],
  ["post", "/api/proposals"],
  ["get", "/api/proposals/my-proposals"],
  ["get", "/api/contracts/my-contracts"],
  ["post", "/api/reviews"],
  ["get", "/api/reviews/given"],
  ["get", "/api/dashboard/client"],
  ["get", "/api/dashboard/freelancer"],
];

describe("unauthorized access", () => {
  it.each(PROTECTED)("%s %s requires login", async (method, path) => {
    const res = await request(app)[method](path).send({});
    expect(res.status).toBe(401);
  });

  it.each([
    ["get", "/api/projects/client/my-projects"],
    ["post", "/api/projects"],
    ["get", "/api/dashboard/client"],
    ["post", "/api/reviews"],
    ["get", "/api/reviews/given"],
  ])("a freelancer cannot use client-only %s %s", async (method, path) => {
    expect((await freelancer.agent[method](path).send({})).status).toBe(403);
  });

  it.each([
    ["post", "/api/proposals"],
    ["get", "/api/proposals/my-proposals"],
    ["get", "/api/dashboard/freelancer"],
  ])("a client cannot use freelancer-only %s %s", async (method, path) => {
    expect((await client.agent[method](path).send({})).status).toBe(403);
  });
});

describe("request hardening", () => {
  it("refuses state-changing requests from an untrusted origin", async () => {
    const evil = await request(app)
      .post("/api/auth/login")
      .set("Origin", "https://evil.example")
      .send({ email: "a@b.com", password: "x" });
    expect(evil.status).toBe(403);

    const trusted = await request(app)
      .post("/api/auth/login")
      .set("Origin", "http://localhost:5173")
      .send({ email: "a@b.com", password: "x" });
    expect(trusted.status).toBe(401); // reached the real login logic
  });

  it("sends no CORS permission to an untrusted origin", async () => {
    const res = await request(app)
      .get("/api/health")
      .set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("sets security headers and hides the framework", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("rejects malformed and oversized JSON", async () => {
    const malformed = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{bad json");
    expect(malformed.status).toBe(400);

    const huge = await request(app)
      .post("/api/auth/login")
      .send({ data: "x".repeat(60 * 1024) });
    expect(huge.status).toBe(413);
  });

  it("answers unknown routes with JSON, not a stack trace", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(JSON.stringify(res.body)).not.toContain("node_modules");
  });
});
