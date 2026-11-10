import { body, query } from "express-validator";
import {
  BUDGET_TYPES,
  CATEGORIES,
  PROJECT_STATUSES,
} from "../utils/constants.js";
import { EXPERIENCE_LEVELS } from "../models/User.js";
import {
  atLeast,
  mongoIdParam,
  optionalChoice,
  optionalCommaList,
  optionalNumber,
  optionalSearch,
  paginationRules,
} from "./commonValidators.js";

const field = (name, isUpdate) =>
  isUpdate ? body(name).optional() : body(name);

const choiceField = (name, values, message, isUpdate) =>
  field(name, isUpdate)
    .isString()
    .withMessage(message)
    .bail()
    .isIn(values)
    .withMessage(message);

const budgetField = (name, label, isUpdate) =>
  field(name, isUpdate)
    .isFloat({ min: 1, max: 1000000 })
    .withMessage(`${label} must be a number between 1 and 1,000,000`)
    .bail()
    .toFloat();

const projectFieldRules = (isUpdate) => [
  field("title", isUpdate)
    .isString()
    .withMessage("Title is required")
    .bail()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage("Title must be between 5 and 100 characters"),

  field("description", isUpdate)
    .isString()
    .withMessage("Description is required")
    .bail()
    .trim()
    .isLength({ min: 30, max: 5000 })
    .withMessage("Description must be between 30 and 5000 characters"),

  choiceField(
    "category",
    CATEGORIES,
    "Please choose a valid category",
    isUpdate,
  ),

  field("requiredSkills", isUpdate)
    .isArray({ min: 1, max: 15 })
    .withMessage("Add between 1 and 15 required skills"),
  body("requiredSkills.*")
    .isString()
    .withMessage("Each skill must be text")
    .bail()
    .trim()
    .isLength({ min: 1, max: 40 })
    .withMessage("Each skill must be between 1 and 40 characters"),

  choiceField(
    "budgetType",
    BUDGET_TYPES,
    "Budget type must be fixed or hourly",
    isUpdate,
  ),
  budgetField("budgetMin", "Minimum budget", isUpdate),
  budgetField("budgetMax", "Maximum budget", isUpdate),

  choiceField(
    "experienceLevel",
    EXPERIENCE_LEVELS,
    "Please choose a valid experience level",
    isUpdate,
  ),

  body("deadline")
    .optional({ values: "falsy" })
    .isISO8601({ strict: true })
    .withMessage("Deadline must be a valid date")
    .bail()
    .toDate()
    .custom((value) => value > new Date())
    .withMessage("Deadline must be in the future"),
];

export const createProjectRules = projectFieldRules(false);

export const updateProjectRules = [
  mongoIdParam("id", "project id"),
  ...projectFieldRules(true),
];

export const listProjectsRules = [
  ...paginationRules,
  optionalSearch("search"),
  optionalChoice("category", CATEGORIES, "Please choose a valid category"),
  optionalChoice(
    "experienceLevel",
    EXPERIENCE_LEVELS,
    "Please choose a valid experience level",
  ),
  optionalChoice(
    "budgetType",
    BUDGET_TYPES,
    "Budget type must be fixed or hourly",
  ),
  optionalNumber("minBudget", "Minimum budget", 1000000),
  optionalNumber("maxBudget", "Maximum budget", 1000000),
  atLeast(
    "maxBudget",
    "minBudget",
    "Maximum budget must be at least the minimum budget",
  ),
  optionalCommaList("skills", "Skills"),
  optionalChoice(
    "sort",
    ["newest", "oldest", "budget_high", "budget_low"],
    "Sort must be newest, oldest, budget_high or budget_low",
  ),
];

export const myProjectsRules = [
  ...paginationRules,
  query("status")
    .optional()
    .isString()
    .withMessage("Invalid status")
    .bail()
    .isIn(PROJECT_STATUSES)
    .withMessage("Invalid status"),
];
