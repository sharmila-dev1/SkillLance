import { expect } from "@jest/globals";
import request from "supertest";
import app from "./testApp.js";

export const PASSWORD = "Passw0rdTest";
let counter = 0;

// Registers a user and returns an `agent` that stays logged in.
export async function registerUser(role, overrides = {}) {
  counter += 1;
  const email = `${role}${counter}.${Date.now()}@test.com`;
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/register").send({
    name: `Test ${role} ${counter}`,
    email,
    password: PASSWORD,
    role,
    ...overrides,
  });
  expect(res.status).toBe(201);
  return { agent, user: res.body.data.user, email };
}

export const projectBody = (overrides = {}) => ({
  title: "Build a responsive portfolio website",
  description:
    "I need a modern, responsive portfolio website built with React and a simple contact form. Design mockups are ready.",
  category: "Web Development",
  requiredSkills: ["React", "CSS"],
  budgetType: "fixed",
  budgetMin: 300,
  budgetMax: 600,
  experienceLevel: "intermediate",
  ...overrides,
});

export const proposalBody = (projectId, overrides = {}) => ({
  project: projectId,
  coverLetter:
    "I have built several React dashboards and can deliver this project cleanly and on time, sharing progress every few days.",
  proposedBudget: 450,
  estimatedDuration: 14,
  ...overrides,
});

export async function postProject(clientAgent, overrides) {
  const res = await clientAgent
    .post("/api/projects")
    .send(projectBody(overrides));
  expect(res.status).toBe(201);
  return res.body.data.project;
}

export async function postProposal(freelancerAgent, projectId, overrides) {
  const res = await freelancerAgent
    .post("/api/proposals")
    .send(proposalBody(projectId, overrides));
  expect(res.status).toBe(201);
  return res.body.data.proposal;
}

export const setProposalStatus = (agent, proposalId, status) =>
  agent.patch(`/api/proposals/${proposalId}/status`).send({ status });

export const setContractStatus = (agent, contractId, status) =>
  agent.patch(`/api/contracts/${contractId}/status`).send({ status });

// project
export async function hireFlow(client, freelancer, { project, proposal } = {}) {
  const createdProject = await postProject(client.agent, project);
  const createdProposal = await postProposal(
    freelancer.agent,
    createdProject._id,
    proposal,
  );
  const res = await setProposalStatus(
    client.agent,
    createdProposal._id,
    "accepted",
  );
  expect(res.status).toBe(200);
  return {
    project: createdProject,
    proposal: createdProposal,
    contract: res.body.data.contract,
  };
}

// delivered (freelancer) -> completed (client)
export async function completeContract(client, freelancer, contractId) {
  const delivered = await setContractStatus(
    freelancer.agent,
    contractId,
    "delivered",
  );
  expect(delivered.status).toBe(200);
  const completed = await setContractStatus(
    client.agent,
    contractId,
    "completed",
  );
  expect(completed.status).toBe(200);
  return completed.body.data.contract;
}
