import mongoose from "mongoose";
import { CONTRACT_STATUSES } from "../utils/constants.js";

const contractSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    acceptedProposal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Proposal",
      required: true,
      unique: true,
    },
    agreedBudget: {
      type: Number,
      required: [true, "Agreed budget is required"],
      min: [1, "Agreed budget must be at least 1"],
    },
    status: {
      type: String,
      enum: CONTRACT_STATUSES,
      default: "active",
    },
    startDate: { type: Date, default: Date.now },
    completionDate: { type: Date },
  },
  { timestamps: true, versionKey: false },
);

contractSchema.index({ client: 1, status: 1 });
contractSchema.index({ freelancer: 1, status: 1 });

export default mongoose.model("Contract", contractSchema);
