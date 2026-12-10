import { body } from "express-validator";
import { EXPERIENCE_LEVELS } from "../models/User.js";
import {
  atLeast,
  optionalChoice,
  optionalCommaList,
  optionalNumber,
  optionalSearch,
  paginationRules,
} from "./commonValidators.js";
import { passwordRule } from "./authValidators.js";

export const listFreelancersRules = [
  ...paginationRules,
  optionalSearch("search"),
  optionalChoice(
    "experienceLevel",
    EXPERIENCE_LEVELS,
    "Please choose a valid experience level",
  ),
  optionalNumber("minRate", "Minimum rate", 10000),
  optionalNumber("maxRate", "Maximum rate", 10000),
  atLeast(
    "maxRate",
    "minRate",
    "Maximum rate must be at least the minimum rate",
  ),
  optionalCommaList("skills", "Skills"),
  optionalChoice(
    "sort",
    ["rating", "newest", "rate_low", "rate_high"],
    "Sort must be rating, newest, rate_low or rate_high",
  ),
];

const optionalText = (name, label, max) =>
  body(name)
    .optional()
    .isString()
    .withMessage(`${label} must be text`)
    .bail()
    .trim()
    .isLength({ max })
    .withMessage(`${label} must be at most ${max} characters`);

const optionalUrl = (name, label) =>
  body(name)
    .optional({ values: "falsy" })
    .isString()
    .withMessage(`${label} must be a link`)
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage(`${label} must be at most 500 characters`)
    .bail()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage(
      `${label} must be a full link starting with http:// or https://`,
    );

const scalarOnly = (value) => ["number", "string"].includes(typeof value);

export const updateProfileRules = [
  body("name")
    .optional()
    .isString()
    .withMessage("Name must be text")
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must be between 2 and 60 characters"),
  optionalText("bio", "Bio", 1000),
  optionalText("location", "Location", 100),
  optionalUrl("profileImage", "Profile image"),

  body("skills")
    .optional()
    .isArray({ max: 15 })
    .withMessage("You can list up to 15 skills"),
  body("skills.*")
    .isString()
    .withMessage("Each skill must be text")
    .bail()
    .trim()
    .isLength({ min: 1, max: 40 })
    .withMessage("Each skill must be between 1 and 40 characters"),

  body("hourlyRate")
    .optional()
    .custom(scalarOnly)
    .withMessage("Hourly rate must be a number")
    .bail()
    .isFloat({ min: 0, max: 10000 })
    .withMessage("Hourly rate must be between 0 and 10,000")
    .bail()
    .toFloat(),

  body("experienceLevel")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Please choose a valid experience level")
    .bail()
    .isIn(EXPERIENCE_LEVELS)
    .withMessage("Please choose a valid experience level"),

  body("portfolio")
    .optional()
    .isArray({ max: 10 })
    .withMessage("You can add up to 10 portfolio projects"),
  body("portfolio.*.title")
    .isString()
    .withMessage("Each portfolio project needs a title")
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Portfolio titles must be between 1 and 100 characters"),
  optionalText("portfolio.*.description", "Portfolio description", 1000),
  optionalUrl("portfolio.*.projectUrl", "Project link"),
  optionalUrl("portfolio.*.imageUrl", "Image link"),
];

export const changePasswordRules = [
  body("currentPassword")
    .isString()
    .withMessage("Current password is required")
    .bail()
    .notEmpty()
    .withMessage("Current password is required"),
  passwordRule("newPassword"),
];
