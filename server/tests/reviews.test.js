import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "./helpers/testApp.js";
import { connectTestDb, disconnectTestDb } from "./helpers/db.js";
import {
  completeContract,
  hireFlow,
  registerUser,
} from "./helpers/factories.js";
import { Review, User } from "../models/index.js";

let clientA;
let clientB;
let f1;
let completed1;
let completed2;
let activeContract;

const review = (agent, body) => agent.post("/api/reviews").send(body);
const goodComment = "Delivered exactly what we needed, on time.";

beforeAll(async () => {
  await connectTestDb();
  clientA = await registerUser("client");
  clientB = await registerUser("client");
  f1 = await registerUser("freelancer");

  completed1 = (await hireFlow(clientA, f1)).contract;
  await completeContract(clientA, f1, completed1._id);
  completed2 = (await hireFlow(clientA, f1)).contract;
  await completeContract(clientA, f1, completed2._id);
  activeContract = (await hireFlow(clientA, f1)).contract;
});
afterAll(disconnectTestDb);

describe("who may review", () => {
  it("rejects the freelancer, other clients and logged-out users", async () => {
    const body = { contract: completed1._id, rating: 5, comment: goodComment };
    expect((await request(app).post("/api/reviews").send(body)).status).toBe(
      401,
    );
    expect((await review(f1.agent, body)).status).toBe(403);
    expect((await review(clientB.agent, body)).status).toBe(403);
  });

  it("rejects a contract that is not completed", async () => {
    const res = await review(clientA.agent, {
      contract: activeContract._id,
      rating: 5,
    });
    expect(res.status).toBe(409);
  });

  it("returns 404 for an unknown contract", async () => {
    const res = await review(clientA.agent, {
      contract: "64b000000000000000000000",
      rating: 5,
    });
    expect(res.status).toBe(404);
  });

  it.each([[0], [6], [4.5], ["abc"], [undefined]])(
    "rejects the rating %p",
    async (rating) => {
      const res = await review(clientA.agent, {
        contract: completed1._id,
        rating,
      });
      expect(res.status).toBe(400);
    },
  );
});

describe("submitting reviews", () => {
  it("takes freelancer, client and project from the contract, not the body", async () => {
    const res = await review(clientA.agent, {
      contract: completed1._id,
      rating: 5,
      comment: goodComment,
      freelancer: "64b000000000000000000000",
      client: "64b000000000000000000000",
      project: "64b000000000000000000000",
    });

    expect(res.status).toBe(201);
    expect(res.body.data.review.freelancer).toBe(f1.user._id);
    expect(res.body.data.review.client).toBe(clientA.user._id);
    expect(res.body.data.review.project).toBe(completed1.project);
  });

  it("allows only one review per project", async () => {
    const res = await review(clientA.agent, {
      contract: completed1._id,
      rating: 1,
    });
    expect(res.status).toBe(409);
  });

  it("recalculates the freelancer's rating from the review records", async () => {
    expect(
      (await review(clientA.agent, { contract: completed2._id, rating: 3 }))
        .status,
    ).toBe(201);

    const freelancer = await User.findById(f1.user._id);
    expect(freelancer.reviewCount).toBe(2);
    expect(freelancer.averageRating).toBe(4);
  });

  it("keeps the rating consistent when two reviews race", async () => {
    const { contract } = await hireFlow(clientA, f1);
    await completeContract(clientA, f1, contract._id);

    const results = await Promise.all([
      review(clientA.agent, { contract: contract._id, rating: 4 }),
      review(clientA.agent, { contract: contract._id, rating: 2 }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);

    const reviews = await Review.find({ freelancer: f1.user._id });
    const average =
      reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;
    const freelancer = await User.findById(f1.user._id);
    expect(freelancer.reviewCount).toBe(reviews.length);
    expect(freelancer.averageRating).toBeCloseTo(average, 2);
  });
});

describe("reading reviews", () => {
  it("shows reviews publicly, with a breakdown and no emails", async () => {
    const res = await request(app).get(
      `/api/reviews/freelancer/${f1.user._id}`,
    );

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    expect(res.body.summary.breakdown[5]).toBe(1);
    expect(res.body.summary.breakdown[3]).toBe(1);
    expect(JSON.stringify(res.body)).not.toContain(clientA.email);
  });

  it("returns 404 for a client id and 400 for a bad id", async () => {
    expect(
      (await request(app).get(`/api/reviews/freelancer/${clientA.user._id}`))
        .status,
    ).toBe(404);
    expect(
      (await request(app).get("/api/reviews/freelancer/notanid")).status,
    ).toBe(400);
  });

  it("includes the review on the contract, and lists reviews only for clients", async () => {
    const contract = await clientA.agent.get(
      `/api/contracts/${completed1._id}`,
    );
    expect(contract.body.data.review.rating).toBe(5);

    expect((await clientA.agent.get("/api/reviews/given")).status).toBe(200);
    expect((await f1.agent.get("/api/reviews/given")).status).toBe(403);

    const awaiting = await clientA.agent.get("/api/reviews/awaiting-review");
    const ids = awaiting.body.data.map((item) => item._id);
    expect(ids).not.toContain(completed1._id);
  });
});
