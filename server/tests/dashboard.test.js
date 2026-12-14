import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import {
  completeContract,
  hireFlow,
  registerUser,
} from "./helpers/factories.js";

let client;
let freelancer;

beforeAll(async () => {
  await connectTestDb();
  client = await registerUser("client");
  freelancer = await registerUser("freelancer");

  // One completed FIXED contract ($500) and one completed HOURLY contract ($40/hr)
  const fixed = await hireFlow(client, freelancer, {
    proposal: { proposedBudget: 500 },
  });
  await completeContract(client, freelancer, fixed.contract._id);
  const hourly = await hireFlow(client, freelancer, {
    project: { budgetType: "hourly", budgetMin: 20, budgetMax: 50 },
    proposal: { proposedBudget: 40 },
  });
  await completeContract(client, freelancer, hourly.contract._id);
});
afterAll(disconnectTestDb);

describe("dashboard access", () => {
  it("needs login and the matching role", async () => {
    expect((await request(app).get("/api/dashboard/client")).status).toBe(401);
    expect((await freelancer.agent.get("/api/dashboard/client")).status).toBe(
      403,
    );
    expect((await client.agent.get("/api/dashboard/freelancer")).status).toBe(
      403,
    );
  });
});

describe("freelancer dashboard", () => {
  it("sums only fixed-price contracts as earnings and counts hourly ones separately", async () => {
    const res = await freelancer.agent.get("/api/dashboard/freelancer");
    const { stats, earnings } = res.body.data;

    expect(res.status).toBe(200);
    expect(stats.completedProjects).toBe(2);
    expect(earnings.earnedFixed).toBe(500); // the $40/hr rate is NOT added
    expect(earnings.hourlyCompleted).toBe(1);
  });

  it("returns six months, with this month holding the earnings", async () => {
    const { earnings } = (
      await freelancer.agent.get("/api/dashboard/freelancer")
    ).body.data;
    expect(earnings.monthly).toHaveLength(6);

    const thisMonth = new Date().toISOString().slice(0, 7);
    const current = earnings.monthly.find((item) => item.month === thisMonth);
    expect(current.total).toBe(500);
  });
});

describe("client dashboard", () => {
  it("returns real counts with every status present", async () => {
    const res = await client.agent.get("/api/dashboard/client");
    const { stats, projectStatus } = res.body.data;

    expect(stats.totalProjects).toBe(2);
    expect(stats.completedProjects).toBe(2);
    expect(stats.activeContracts).toBe(0);
    expect(stats.awaitingReview).toBe(2);
    expect(Object.keys(projectStatus).sort()).toEqual([
      "cancelled",
      "completed",
      "in_progress",
      "open",
    ]);
  });
});
