import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import { PASSWORD, registerUser } from "./helpers/factories.js";
import { User } from "../models/index.js";

let client;
let freelancer;

beforeAll(async () => {
  await connectTestDb();
  client = await registerUser("client");
  freelancer = await registerUser("freelancer");
});
afterAll(disconnectTestDb);

describe("profile", () => {
  it("returns your own profile, including your email", async () => {
    const res = await freelancer.agent.get("/api/users/me");
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(freelancer.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it("updates allowed fields and cleans skills and portfolio", async () => {
    const res = await freelancer.agent.put("/api/users/me").send({
      bio: "Full-stack developer who builds clean, reliable apps.",
      skills: ["React", "react", "Node.js"],
      hourlyRate: 28,
      portfolio: [
        {
          _id: "64b000000000000000000000",
          title: "Task manager",
          projectUrl: "https://example.com/tasks",
          extra: "dropped",
        },
      ],
    });

    expect(res.status).toBe(200);
    const { skills, portfolio } = res.body.data.user;
    expect(skills).toEqual(["React", "Node.js"]); // duplicate removed
    expect(portfolio[0]._id).not.toBe("64b000000000000000000000"); // client _id ignored
    expect(portfolio[0].extra).toBeUndefined();
  });

  it("ignores email, role, rating and password fields (mass assignment)", async () => {
    const res = await freelancer.agent.put("/api/users/me").send({
      name: "Renamed Freelancer",
      email: "hacker@test.com",
      role: "client",
      averageRating: 5,
      reviewCount: 99,
      passwordHash: "x",
    });

    expect(res.status).toBe(200);
    const stored = await User.findById(freelancer.user._id);
    expect(stored.name).toBe("Renamed Freelancer");
    expect(stored.email).toBe(freelancer.email);
    expect(stored.role).toBe("freelancer");
    expect(stored.averageRating).toBe(0);
    expect(stored.reviewCount).toBe(0);
  });

  it("gives clients no freelancer-only fields", async () => {
    const res = await client.agent
      .put("/api/users/me")
      .send({ skills: ["React"], hourlyRate: 50 });
    expect(res.status).toBe(400); // nothing valid left to update

    const ok = await client.agent
      .put("/api/users/me")
      .send({ bio: "We hire designers." });
    expect(ok.status).toBe(200);
  });

  it.each([
    ["a javascript: image link", { profileImage: "javascript:alert(1)" }],
    [
      "an ftp portfolio link",
      { portfolio: [{ title: "X", projectUrl: "ftp://x.com" }] },
    ],
    ["a negative rate", { hourlyRate: -5 }],
    ["an unknown experience level", { experienceLevel: "god" }],
    ["skills as a string", { skills: "React" }],
    ["a one-letter name", { name: "A" }],
  ])("rejects %s", async (_label, body) => {
    expect(
      (await freelancer.agent.put("/api/users/me").send(body)).status,
    ).toBe(400);
  });

  it("requires login", async () => {
    expect((await request(app).get("/api/users/me")).status).toBe(401);
    expect(
      (await request(app).put("/api/users/me").send({ bio: "x" })).status,
    ).toBe(401);
  });
});

describe("public freelancer directory", () => {
  it("never exposes emails, and hides clients", async () => {
    const list = await request(app).get("/api/users/freelancers");
    expect(list.status).toBe(200);
    expect(JSON.stringify(list.body)).not.toContain("@test.com");

    expect(
      (await request(app).get(`/api/users/freelancers/${client.user._id}`))
        .status,
    ).toBe(404);
    const profile = await request(app).get(
      `/api/users/freelancers/${freelancer.user._id}`,
    );
    expect(profile.status).toBe(200);
    expect(profile.body.data.freelancer.email).toBeUndefined();
  });

  it("filters by exact skill and validates the query", async () => {
    const react = await request(app).get("/api/users/freelancers?skills=react");
    expect(
      react.body.data.some((item) => item._id === freelancer.user._id),
    ).toBe(true);
    const other = await request(app).get("/api/users/freelancers?skills=cobol");
    expect(other.body.data).toHaveLength(0);
    expect(
      (await request(app).get("/api/users/freelancers?minRate=50&maxRate=10"))
        .status,
    ).toBe(400);
  });
});

describe("changing the password", () => {
  it("requires the current password and a different, valid new one", async () => {
    const url = "/api/users/me/password";
    const wrong = await client.agent
      .put(url)
      .send({ currentPassword: "WrongPass123", newPassword: "NewPassw0rd" });
    expect(wrong.status).toBe(400);
    const same = await client.agent
      .put(url)
      .send({ currentPassword: PASSWORD, newPassword: PASSWORD });
    expect(same.status).toBe(400);
    const weak = await client.agent
      .put(url)
      .send({ currentPassword: PASSWORD, newPassword: "short" });
    expect(weak.status).toBe(400);
    const injection = await client.agent
      .put(url)
      .send({ currentPassword: { $gt: "" }, newPassword: "NewPassw0rd1" });
    expect(injection.status).toBe(400);
  });

  it("switches to the new password", async () => {
    const res = await client.agent
      .put("/api/users/me/password")
      .send({ currentPassword: PASSWORD, newPassword: "NewPassw0rd" });
    expect(res.status).toBe(200);

    const oldLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: client.email, password: PASSWORD });
    expect(oldLogin.status).toBe(401);
    const newLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: client.email, password: "NewPassw0rd" });
    expect(newLogin.status).toBe(200);
  });
});
