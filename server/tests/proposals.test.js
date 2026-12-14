import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import {
  postProject,
  postProposal,
  proposalBody,
  registerUser,
} from "./helpers/factories.js";
import { Project, Proposal } from "../models/index.js";
import request from "supertest";

let clientA;
let clientB;
let f1;
let f2;

beforeAll(async () => {
  await connectTestDb();
  clientA = await registerUser("client");
  clientB = await registerUser("client");
  f1 = await registerUser("freelancer");
  f2 = await registerUser("freelancer");
});
afterAll(disconnectTestDb);

describe("submitting proposals", () => {
  it("is allowed for freelancers only", async () => {
    const project = await postProject(clientA.agent);
    const body = proposalBody(project._id);
    expect((await request(app).post("/api/proposals").send(body)).status).toBe(
      401,
    );
    expect((await clientA.agent.post("/api/proposals").send(body)).status).toBe(
      403,
    );
  });

  it("ignores status and freelancer from the body (mass assignment)", async () => {
    const project = await postProject(clientA.agent);
    const res = await f1.agent
      .post("/api/proposals")
      .send(
        proposalBody(project._id, {
          status: "accepted",
          freelancer: "64b000000000000000000000",
        }),
      );

    expect(res.status).toBe(201);
    expect(res.body.data.proposal.status).toBe("pending");
    expect(res.body.data.proposal.freelancer).toBe(f1.user._id);
  });

  it.each([
    ["a short cover letter", { coverLetter: "Too short" }],
    ["a zero budget", { proposedBudget: 0 }],
    ["a fractional duration", { estimatedDuration: 2.5 }],
    ["an invalid project id", { project: "abc" }],
  ])("rejects %s", async (_label, overrides) => {
    const project = await postProject(clientA.agent);
    const res = await f1.agent
      .post("/api/proposals")
      .send(proposalBody(project._id, overrides));
    expect(res.status).toBe(400);
  });

  it("returns 404 for an unknown project and 409 for a closed one", async () => {
    const unknown = await f1.agent
      .post("/api/proposals")
      .send(proposalBody("64b000000000000000000000"));
    expect(unknown.status).toBe(404);

    const project = await postProject(clientA.agent);
    await Project.updateOne({ _id: project._id }, { status: "in_progress" });
    const closed = await f1.agent
      .post("/api/proposals")
      .send(proposalBody(project._id));
    expect(closed.status).toBe(409);
  });
});

describe("duplicate prevention", () => {
  it("blocks a second active proposal from the same freelancer", async () => {
    const project = await postProject(clientA.agent);
    await postProposal(f1.agent, project._id);
    const again = await f1.agent
      .post("/api/proposals")
      .send(proposalBody(project._id));
    expect(again.status).toBe(409);
  });

  it("lets only one of two simultaneous submissions through (database index)", async () => {
    const project = await postProject(clientA.agent);
    const results = await Promise.all([
      f2.agent.post("/api/proposals").send(proposalBody(project._id)),
      f2.agent.post("/api/proposals").send(proposalBody(project._id)),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(
      await Proposal.countDocuments({
        project: project._id,
        freelancer: f2.user._id,
      }),
    ).toBe(1);
  });

  it("allows resubmitting after a withdrawal, but not after a rejection", async () => {
    const project = await postProject(clientA.agent);
    const first = await postProposal(f1.agent, project._id);

    const withdrawn = await f1.agent.patch(
      `/api/proposals/${first._id}/withdraw`,
    );
    expect(withdrawn.status).toBe(200);
    expect(withdrawn.body.data.proposal.status).toBe("withdrawn");

    const second = await postProposal(f1.agent, project._id);
    await Proposal.updateOne({ _id: second._id }, { status: "rejected" });

    const third = await f1.agent
      .post("/api/proposals")
      .send(proposalBody(project._id));
    expect(third.status).toBe(409);
  });
});

describe("editing and withdrawing", () => {
  it("lets only the owner edit or withdraw, and only while pending", async () => {
    const project = await postProject(clientA.agent);
    const proposal = await postProposal(f1.agent, project._id);
    const url = `/api/proposals/${proposal._id}`;

    expect((await f2.agent.put(url).send({ proposedBudget: 10 })).status).toBe(
      403,
    );
    expect((await f2.agent.patch(`${url}/withdraw`)).status).toBe(403);

    const edited = await f1.agent
      .put(url)
      .send({ proposedBudget: 900, status: "accepted" });
    expect(edited.status).toBe(200);
    expect(edited.body.data.proposal.proposedBudget).toBe(900);
    expect(edited.body.data.proposal.status).toBe("pending");

    expect((await f1.agent.put(url).send({ status: "accepted" })).status).toBe(
      400,
    );

    await f1.agent.patch(`${url}/withdraw`);
    expect((await f1.agent.put(url).send({ proposedBudget: 800 })).status).toBe(
      409,
    );
    expect((await f1.agent.patch(`${url}/withdraw`)).status).toBe(409);
  });
});

describe("who can see proposals", () => {
  it("shows a project's proposals only to its owner, without freelancer emails", async () => {
    const project = await postProject(clientA.agent);
    await postProposal(f1.agent, project._id);
    const url = `/api/proposals/project/${project._id}`;

    expect((await clientB.agent.get(url)).status).toBe(403);
    expect((await f1.agent.get(url)).status).toBe(403);

    const res = await clientA.agent.get(url);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(JSON.stringify(res.body)).not.toContain(f1.email);
  });

  it("shows a freelancer only their own proposals", async () => {
    const project = await postProject(clientA.agent);
    await postProposal(f1.agent, project._id);

    const mine = await f1.agent.get(
      `/api/proposals/my-proposals?project=${project._id}`,
    );
    expect(mine.body.data).toHaveLength(1);
    const theirs = await f2.agent.get(
      `/api/proposals/my-proposals?project=${project._id}`,
    );
    expect(theirs.body.data).toHaveLength(0);
    expect(
      (await f1.agent.get("/api/proposals/my-proposals?status=hack")).status,
    ).toBe(400);
  });
});
