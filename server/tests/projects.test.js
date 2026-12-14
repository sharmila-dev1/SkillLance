import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import { postProject, projectBody, registerUser } from "./helpers/factories.js";
import { Project } from "../models/index.js";

let client;
let otherClient;
let freelancer;

beforeAll(async () => {
  await connectTestDb();
  client = await registerUser("client");
  otherClient = await registerUser("client");
  freelancer = await registerUser("freelancer");
});
afterAll(disconnectTestDb);

describe("creating projects", () => {
  it("is allowed for clients only", async () => {
    expect(
      (await request(app).post("/api/projects").send(projectBody())).status,
    ).toBe(401);
    expect(
      (await freelancer.agent.post("/api/projects").send(projectBody())).status,
    ).toBe(403);
  });

  it("ignores status and client from the request body (mass assignment)", async () => {
    const res = await client.agent
      .post("/api/projects")
      .send(
        projectBody({
          status: "completed",
          client: "64b000000000000000000000",
        }),
      );

    expect(res.status).toBe(201);
    expect(res.body.data.project.status).toBe("open");
    expect(res.body.data.project.client).toBe(client.user._id);
  });

  it.each([
    ["a short title", { title: "Hi" }],
    ["an unknown category", { category: "Cooking" }],
    ["no skills", { requiredSkills: [] }],
    ["a maximum budget below the minimum", { budgetMin: 600, budgetMax: 300 }],
    ["a deadline in the past", { deadline: "2020-01-01" }],
  ])("rejects %s", async (_label, overrides) => {
    const res = await client.agent
      .post("/api/projects")
      .send(projectBody(overrides));
    expect(res.status).toBe(400);
  });
});

describe("editing and deleting", () => {
  it("lets only the owner change a project", async () => {
    const project = await postProject(client.agent);
    const url = `/api/projects/${project._id}`;

    expect(
      (await otherClient.agent.put(url).send({ title: "Hijacked title here" }))
        .status,
    ).toBe(403);
    expect((await otherClient.agent.delete(url)).status).toBe(403);

    const edited = await client.agent
      .put(url)
      .send({ title: "A better portfolio website" });
    expect(edited.status).toBe(200);
    expect(edited.body.data.project.title).toBe("A better portfolio website");

    expect((await client.agent.delete(url)).status).toBe(200);
    expect((await request(app).get(url)).status).toBe(404);
  });

  it("refuses to edit or delete a project that is no longer open", async () => {
    const project = await postProject(client.agent);
    await Project.updateOne({ _id: project._id }, { status: "in_progress" });
    const url = `/api/projects/${project._id}`;

    expect(
      (await client.agent.put(url).send({ title: "Too late to change" }))
        .status,
    ).toBe(409);
    expect((await client.agent.delete(url)).status).toBe(409);
  });

  it("validates the budget rule on partial updates too", async () => {
    const project = await postProject(client.agent);
    const res = await client.agent
      .put(`/api/projects/${project._id}`)
      .send({ budgetMax: 100 });
    expect(res.status).toBe(400);
  });
});

describe("public listing, search and filters", () => {
  const token = `Quokka${Date.now()}`;

  beforeAll(async () => {
    await postProject(client.agent, {
      title: `Build ${token} dashboard`,
      requiredSkills: ["Figma"],
      budgetMin: 800,
      budgetMax: 1500,
    });
    const hidden = await postProject(client.agent, {
      title: `Hidden ${token} project`,
    });
    await Project.updateOne({ _id: hidden._id }, { status: "in_progress" });
  });

  const search = (query) =>
    request(app).get(`/api/projects?search=${token}${query}`);

  it("lists open projects only and never leaks the client's email", async () => {
    const res = await search("");
    expect(res.status).toBe(200);
    expect(res.body.pagination.total).toBe(1);
    expect(JSON.stringify(res.body)).not.toContain(client.email);
  });

  it("searches case-insensitively", async () => {
    const res = await request(app).get(
      `/api/projects?search=${token.toLowerCase()}`,
    );
    expect(res.body.pagination.total).toBe(1);
  });

  it("treats regex characters as plain text", async () => {
    for (const term of [".*", "(", "[a-"]) {
      const res = await request(app).get(
        `/api/projects?search=${encodeURIComponent(term)}`,
      );
      expect(res.status).toBe(200);
      expect(res.body.pagination.total).toBe(0);
    }
  });

  it("matches budgets by range overlap", async () => {
    expect(
      (await search("&minBudget=1000&maxBudget=2000")).body.pagination.total,
    ).toBe(1);
    expect((await search("&minBudget=1600")).body.pagination.total).toBe(0);
    expect((await search("&maxBudget=700")).body.pagination.total).toBe(0);
  });

  it("filters by skill (any, ignoring case), category and level", async () => {
    expect((await search("&skills=figma")).body.pagination.total).toBe(1);
    expect((await search("&skills=cobol")).body.pagination.total).toBe(0);
    expect((await search("&category=Data%20Entry")).body.pagination.total).toBe(
      0,
    );
    expect(
      (await search("&experienceLevel=expert")).body.pagination.total,
    ).toBe(0);
  });

  it("paginates", async () => {
    const paginationToken = `Pager${Date.now()}`;
    for (let i = 0; i < 3; i += 1) {
      await postProject(client.agent, {
        title: `${paginationToken} number ${i}`,
      });
    }
    const res = await request(app).get(
      `/api/projects?search=${paginationToken}&limit=2&page=2`,
    );
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.totalPages).toBe(2);
    expect(res.body.pagination.hasPrevPage).toBe(true);
  });

  it.each([
    ["limit=500"],
    ["page=abc"],
    ["sort=hack"],
    ["minBudget=500&maxBudget=100"],
    ["category=Cooking"],
    ["search[$gt]=a"],
    ["search=a&search=b"],
  ])("rejects the bad query string %s", async (queryString) => {
    const res = await request(app).get(`/api/projects?${queryString}`);
    expect(res.status).toBe(400);
  });
});
