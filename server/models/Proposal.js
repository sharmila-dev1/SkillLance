import mongoose from "mongoose";
import { PROPOSAL_STATUSES } from "../utils/constants.js";

const MAX_BUDGET = 1000000;

const proposalSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    coverLetter: {
      type: String,
      required: [true, "Cover letter is required"],
      trim: true,
      minlength: [50, "Cover letter must be at least 50 characters"],
      maxlength: [3000, "Cover letter must be at most 3000 characters"],
    },
    proposedBudget: {
      type: Number,
      required: [true, "Proposed budget is required"],
      min: [1, "Proposed budget must be at least 1"],
      max: [MAX_BUDGET, "Proposed budget is too large"],
    },
    // Estimated delivery time, in days
    estimatedDuration: {
      type: Number,
      required: [true, "Estimated duration is required"],
      min: [1, "Estimated duration must be at least 1 day"],
      max: [730, "Estimated duration must be at most 730 days"],
      validate: {
        validator: Number.isInteger,
        message: "Estimated duration must be a whole number of days",
      },
    },
    status: {
      type: String,
      enum: PROPOSAL_STATUSES,
      default: "pending",
    },
  },
  { timestamps: true, versionKey: false }
);

proposalSchema.index(
  { project: 1, freelancer: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "accepted"] } },
  }
);
proposalSchema.index({ project: 1, status: 1, createdAt: -1 }); // proposals on a project
proposalSchema.index({ freelancer: 1, createdAt: -1 }); // "my proposals"

export default mongoose.model("Proposal", proposalSchema);