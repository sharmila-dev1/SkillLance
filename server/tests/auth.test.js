import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import { PASSWORD, registerUser } from "./helpers/factories.js";
import { User } from "../models/index.js";

beforeAll(connectTestDb);
afterAll(disconnectTestDb);

const validRegistration = (overrides = {}) => ({
  name: "New User",
  email: "newuser@test.com",
  password: PASSWORD,
  role: "client",
  ...overrides,
});

describe("registration", () => {
  it("creates the account, sets an HttpOnly cookie and never returns the hash", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send(validRegistration());

    expect(res.status).toBe(201);
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain(PASSWORD);
    expect(res.headers["set-cookie"].join(";")).toMatch(/HttpOnly/i);

    const stored = await User.findOne({ email: "newuser@test.com" }).select(
      "+passwordHash",
    );
    expect(stored.passwordHash).not.toBe(PASSWORD);
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/); // a bcrypt hash
  });

  it("rejects a duplicate email, ignoring letter case", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(validRegistration({ email: "dupe@test.com" }));
    const res = await request(app)
      .post("/api/auth/register")
      .send(validRegistration({ email: "DUPE@test.com" }));
    expect(res.status).toBe(409);
  });

  it.each([
    ["an admin role", { role: "admin" }],
    ["a short password", { password: "short1" }],
    ["a password without a number", { password: "onlyletters" }],
    ["an invalid email", { email: "not-an-email" }],
    ["a one-letter name", { name: "A" }],
  ])("rejects %s", async (_label, overrides) => {
    const res = await request(app)
      .post("/api/auth/register")
      .send(validRegistration({ email: "other@test.com", ...overrides }));
    expect(res.status).toBe(400);
  });

  it("stores no freelancer-only fields on a client", async () => {
    const { user } = await registerUser("client");
    const doc = await User.findById(user._id).lean();
    expect(doc.skills).toBeUndefined();
    expect(doc.averageRating).toBeUndefined();
  });
});

describe("login, session and logout", () => {
  it("logs in, serves /me, and stops serving it after logout", async () => {
    const { agent, email } = await registerUser("freelancer");
    await agent.post("/api/auth/logout");
    expect((await agent.get("/api/auth/me")).status).toBe(401);

    const login = await agent
      .post("/api/auth/login")
      .send({ email, password: PASSWORD });
    expect(login.status).toBe(200);
    expect((await agent.get("/api/auth/me")).status).toBe(200);

    await agent.post("/api/auth/logout");
    expect((await agent.get("/api/auth/me")).status).toBe(401);
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const { email } = await registerUser("client");
    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "WrongPass123" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@test.com", password: "WrongPass123" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });

  it("blocks a NoSQL injection attempt", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: { $gt: "" }, password: "x" });
    expect(res.status).toBe(400);
  });

  it("rejects a tampered token", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "token=not.a.real.jwt");
    expect(res.status).toBe(401);
  });
});
