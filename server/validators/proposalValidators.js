import { body, query } from "express-validator";
import { PROPOSAL_STATUSES } from "../utils/constants.js";
import {
  mongoIdParam,
  optionalChoice,
  paginationRules,
} from "./commonValidators.js";

const field = (name, isUpdate) =>
  isUpdate ? body(name).optional() : body(name);

const scalarOnly = (value) => ["number", "string"].includes(typeof value);

const proposalFieldRules = (isUpdate) => [
  field("coverLetter", isUpdate)
    .isString()
    .withMessage("Cover letter is required")
    .bail()
    .trim()
    .isLength({ min: 50, max: 3000 })
    .withMessage("Cover letter must be between 50 and 3000 characters"),

  field("proposedBudget", isUpdate)
    .custom(scalarOnly)
    .withMessage("Proposed budget must be a number")
    .bail()
    .isFloat({ min: 1, max: 1000000 })
    .withMessage("Proposed budget must be a number between 1 and 1,000,000")
    .bail()
    .toFloat(),

  field("estimatedDuration", isUpdate)
    .custom(scalarOnly)
    .withMessage("Estimated duration must be a whole number of days")
    .bail()
    .isInt({ min: 1, max: 730 })
    .withMessage("Estimated duration must be between 1 and 730 days")
    .bail()
    .toInt(),
];

export const createProposalRules = [
  body("project")
    .isString()
    .withMessage("Project is required")
    .bail()
    .isMongoId()
    .withMessage("Invalid project id"),
  ...proposalFieldRules(false),
];

export const updateProposalRules = [
  mongoIdParam("id", "proposal id"),
  ...proposalFieldRules(true),
];

const statusFilter = optionalChoice(
  "status",
  PROPOSAL_STATUSES,
  "Invalid proposal status",
);

export const myProposalsRules = [
  ...paginationRules,
  statusFilter,
  query("project")
    .optional()
    .isString()
    .withMessage("Invalid project id")
    .bail()
    .isMongoId()
    .withMessage("Invalid project id"),
];

export const projectProposalsRules = [
  mongoIdParam("projectId", "project id"),
  ...paginationRules,
  statusFilter,
];

export const proposalStatusRules = [
  mongoIdParam("id", "proposal id"),
  body("status")
    .isString()
    .withMessage("Status must be accepted or rejected")
    .bail()
    .isIn(["accepted", "rejected"])
    .withMessage("Status must be accepted or rejected"),
];
