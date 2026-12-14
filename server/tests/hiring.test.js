import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import mongoose from "mongoose";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import {
  postProject,
  postProposal,
  registerUser,
  setProposalStatus,
} from "./helpers/factories.js";
import { Contract, Project, Proposal } from "../models/index.js";

let clientA;
let clientB;
let f1;
let f2;
let f3;

beforeAll(async () => {
  await connectTestDb();
  clientA = await registerUser("client");
  clientB = await registerUser("client");
  f1 = await registerUser("freelancer");
  f2 = await registerUser("freelancer");
  f3 = await registerUser("freelancer");
});
afterAll(disconnectTestDb);

describe("accepting a proposal", () => {
  it("hires one freelancer, closes the competition and starts the project", async () => {
    const project = await postProject(clientA.agent);
    const p1 = await postProposal(f1.agent, project._id, {
      proposedBudget: 777,
    });
    const p2 = await postProposal(f2.agent, project._id);
    const p3 = await postProposal(f3.agent, project._id);
    await f3.agent.patch(`/api/proposals/${p3._id}/withdraw`);

    const res = await setProposalStatus(clientA.agent, p1._id, "accepted");

    expect(res.status).toBe(200);
    expect(res.body.data.proposal.status).toBe("accepted");
    expect(res.body.data.contract.status).toBe("active");
    expect(res.body.data.contract.agreedBudget).toBe(777);
    expect(res.body.data.contract.freelancer).toBe(f1.user._id);

    expect((await Project.findById(project._id)).status).toBe("in_progress");
    expect((await Proposal.findById(p2._id)).status).toBe("rejected");
    expect((await Proposal.findById(p3._id)).status).toBe("withdrawn");
    expect(await Contract.countDocuments({ project: project._id })).toBe(1);
  });

  it("refuses anyone who is not the project's owner, changing nothing", async () => {
    const project = await postProject(clientA.agent);
    const proposal = await postProposal(f1.agent, project._id);

    expect(
      (await setProposalStatus(clientB.agent, proposal._id, "accepted")).status,
    ).toBe(403);
    expect(
      (await setProposalStatus(f1.agent, proposal._id, "accepted")).status,
    ).toBe(403);

    expect((await Project.findById(project._id)).status).toBe("open");
    expect((await Proposal.findById(proposal._id)).status).toBe("pending");
  });

  it("refuses a second hire and a withdrawn proposal", async () => {
    const project = await postProject(clientA.agent);
    const p1 = await postProposal(f1.agent, project._id);
    const p2 = await postProposal(f2.agent, project._id);
    await setProposalStatus(clientA.agent, p1._id, "accepted");

    expect(
      (await setProposalStatus(clientA.agent, p1._id, "accepted")).status,
    ).toBe(409);
    expect(
      (await setProposalStatus(clientA.agent, p2._id, "accepted")).status,
    ).toBe(409);

    const other = await postProject(clientA.agent);
    const withdrawn = await postProposal(f3.agent, other._id);
    await f3.agent.patch(`/api/proposals/${withdrawn._id}/withdraw`);
    expect(
      (await setProposalStatus(clientA.agent, withdrawn._id, "accepted"))
        .status,
    ).toBe(409);
    expect((await Project.findById(other._id)).status).toBe("open");
  });

  it("lets only one of two simultaneous accepts win", async () => {
    const project = await postProject(clientA.agent);
    const p1 = await postProposal(f1.agent, project._id);
    const p2 = await postProposal(f2.agent, project._id);

    const results = await Promise.all([
      setProposalStatus(clientA.agent, p1._id, "accepted"),
      setProposalStatus(clientA.agent, p2._id, "accepted"),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await Contract.countDocuments({ project: project._id })).toBe(1);
  });

  it("rolls everything back when a step fails (transaction)", async () => {
    const project = await postProject(clientA.agent);
    const p1 = await postProposal(f1.agent, project._id);
    const p2 = await postProposal(f2.agent, project._id);

    await Contract.create({
      project: project._id,
      client: clientA.user._id,
      freelancer: f3.user._id,
      acceptedProposal: new mongoose.Types.ObjectId(),
      agreedBudget: 100,
    });

    const res = await setProposalStatus(clientA.agent, p1._id, "accepted");
    expect(res.status).toBe(409);

    expect((await Project.findById(project._id)).status).toBe("open");
    expect((await Proposal.findById(p1._id)).status).toBe("pending");
    expect((await Proposal.findById(p2._id)).status).toBe("pending");
  });
});

describe("declining a proposal", () => {
  it("rejects only that proposal and keeps the project open", async () => {
    const project = await postProject(clientA.agent);
    const p1 = await postProposal(f1.agent, project._id);
    const p2 = await postProposal(f2.agent, project._id);

    const res = await setProposalStatus(clientA.agent, p1._id, "rejected");
    expect(res.status).toBe(200);
    expect((await Proposal.findById(p2._id)).status).toBe("pending");
    expect((await Project.findById(project._id)).status).toBe("open");

    expect(
      (await setProposalStatus(clientA.agent, p1._id, "rejected")).status,
    ).toBe(409);
  });

  it("rejects invalid statuses", async () => {
    const project = await postProject(clientA.agent);
    const proposal = await postProposal(f1.agent, project._id);
    for (const status of ["withdrawn", "hack", "pending"]) {
      expect(
        (await setProposalStatus(clientA.agent, proposal._id, status)).status,
      ).toBe(400);
    }
  });
});
