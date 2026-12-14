import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import {
  completeContract,
  hireFlow,
  registerUser,
  setContractStatus,
} from "./helpers/factories.js";
import { Project } from "../models/index.js";

let client;
let freelancer;
let stranger;

beforeAll(async () => {
  await connectTestDb();
  client = await registerUser("client");
  freelancer = await registerUser("freelancer");
  stranger = await registerUser("freelancer");
});
afterAll(disconnectTestDb);

describe("completion workflow", () => {
  it("enforces who may do what, from which state", async () => {
    const { project, contract } = await hireFlow(client, freelancer);
    const id = contract._id;

    expect(
      (await setContractStatus(client.agent, id, "delivered")).status,
    ).toBe(403);
    expect(
      (await setContractStatus(stranger.agent, id, "delivered")).status,
    ).toBe(403);
    expect(
      (await setContractStatus(freelancer.agent, id, "completed")).status,
    ).toBe(403);

    expect(
      (await setContractStatus(client.agent, id, "completed")).status,
    ).toBe(409);

    expect(
      (await setContractStatus(freelancer.agent, id, "delivered")).status,
    ).toBe(200);
    expect(
      (await setContractStatus(freelancer.agent, id, "delivered")).status,
    ).toBe(409);
    expect(
      (await setContractStatus(client.agent, id, "cancelled")).status,
    ).toBe(409);
    expect(
      (await setContractStatus(freelancer.agent, id, "active")).status,
    ).toBe(403);

    expect((await setContractStatus(client.agent, id, "active")).status).toBe(
      200,
    );
    expect(
      (await setContractStatus(freelancer.agent, id, "delivered")).status,
    ).toBe(200);
    const done = await setContractStatus(client.agent, id, "completed");

    expect(done.status).toBe(200);
    expect(done.body.data.contract.completionDate).toBeTruthy();
    expect((await Project.findById(project._id)).status).toBe("completed");

    expect(
      (await setContractStatus(client.agent, id, "cancelled")).status,
    ).toBe(409);
    expect(
      (await setContractStatus(freelancer.agent, id, "delivered")).status,
    ).toBe(409);
  });

  it("lets either party cancel an active contract, which cancels the project", async () => {
    const first = await hireFlow(client, freelancer);
    expect(
      (
        await setContractStatus(
          freelancer.agent,
          first.contract._id,
          "cancelled",
        )
      ).status,
    ).toBe(200);
    expect((await Project.findById(first.project._id)).status).toBe(
      "cancelled",
    );

    const second = await hireFlow(client, freelancer);
    expect(
      (await setContractStatus(client.agent, second.contract._id, "cancelled"))
        .status,
    ).toBe(200);
  });

  it("rejects unknown statuses and ignores extra fields", async () => {
    const { contract } = await hireFlow(client, freelancer);
    expect(
      (await setContractStatus(freelancer.agent, contract._id, "hack")).status,
    ).toBe(400);
    expect(
      (await setContractStatus(freelancer.agent, contract._id, "pending"))
        .status,
    ).toBe(400);

    const res = await freelancer.agent
      .patch(`/api/contracts/${contract._id}/status`)
      .send({ status: "delivered", agreedBudget: 99999 });
    expect(res.body.data.contract.agreedBudget).toBe(contract.agreedBudget);
  });
});

describe("contract privacy", () => {
  it("is visible only to its two parties, without emails", async () => {
    const { contract } = await hireFlow(client, freelancer);
    const url = `/api/contracts/${contract._id}`;

    expect((await request(app).get(url)).status).toBe(401);
    expect((await stranger.agent.get(url)).status).toBe(403);

    for (const party of [client, freelancer]) {
      const res = await party.agent.get(url);
      expect(res.status).toBe(200);
      const text = JSON.stringify(res.body);
      expect(text).not.toContain(client.email);
      expect(text).not.toContain(freelancer.email);
    }
  });

  it("lists only your own side in my-contracts", async () => {
    const { contract } = await hireFlow(client, freelancer);
    const mine = await freelancer.agent.get("/api/contracts/my-contracts");
    expect(mine.body.data.some((item) => item._id === contract._id)).toBe(true);
    const strangers = await stranger.agent.get("/api/contracts/my-contracts");
    expect(strangers.body.data).toHaveLength(0);
    expect(
      (await client.agent.get("/api/contracts/my-contracts?status=hack"))
        .status,
    ).toBe(400);
  });

  it("completes a contract end to end through the helpers", async () => {
    const { contract } = await hireFlow(client, freelancer);
    const done = await completeContract(client, freelancer, contract._id);
    expect(done.status).toBe("completed");
  });
});
