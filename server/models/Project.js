import mongoose from "mongoose";
import {
  BUDGET_TYPES,
  CATEGORIES,
  PROJECT_STATUSES,
} from "../utils/constants.js";
import { EXPERIENCE_LEVELS } from "./User.js";

const MAX_SKILLS = 15;
const MAX_BUDGET = 1000000;

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [30, "Description must be at least 30 characters"],
      maxlength: [5000, "Description must be at most 5000 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: { values: CATEGORIES, message: "Please choose a valid category" },
    },
    requiredSkills: {
      type: [{ type: String, trim: true, maxlength: 40 }],
      validate: {
        validator: (skills) => skills.length >= 1 && skills.length <= MAX_SKILLS,
        message: `Add between 1 and ${MAX_SKILLS} required skills`,
      },
    },
    budgetType: {
      type: String,
      required: [true, "Budget type is required"],
      enum: { values: BUDGET_TYPES, message: "Budget type must be fixed or hourly" },
    },
    budgetMin: {
      type: Number,
      required: [true, "Minimum budget is required"],
      min: [1, "Minimum budget must be at least 1"],
      max: [MAX_BUDGET, "Minimum budget is too large"],
    },
    budgetMax: {
      type: Number,
      required: [true, "Maximum budget is required"],
      min: [1, "Maximum budget must be at least 1"],
      max: [MAX_BUDGET, "Maximum budget is too large"],
    },
    experienceLevel: {
      type: String,
      required: [true, "Experience level is required"],
      enum: {
        values: EXPERIENCE_LEVELS,
        message: "Please choose a valid experience level",
      },
    },
    deadline: { type: Date },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: "open",
    },
  },
  { timestamps: true, versionKey: false }
);

// Cross-field rule. Runs on create AND on every save() of an existing project.
projectSchema.pre("validate", function () {
  if (
    this.budgetMin != null &&
    this.budgetMax != null &&
    this.budgetMax < this.budgetMin
  ) {
    this.invalidate(
      "budgetMax",
      "Maximum budget must be at least the minimum budget"
    );
  }
});

projectSchema.index({ status: 1, createdAt: -1 }); // public list of open projects
projectSchema.index({ client: 1, createdAt: -1 }); // a client's own projects
projectSchema.index({ category: 1, status: 1 }); // category filter 

export default mongoose.model("Project", projectSchema);