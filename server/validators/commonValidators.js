import { param, query } from "express-validator";
import { MAX_LIMIT } from "../utils/pagination.js";
import { parseCommaList } from "../utils/queryHelpers.js";

export const mongoIdParam = (name = "id", label = "id") =>
  param(name).isMongoId().withMessage(`Invalid ${label}`);

export const paginationRules = [
  query("page")
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage("Page must be a positive whole number")
    .toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: MAX_LIMIT })
    .withMessage(`Limit must be between 1 and ${MAX_LIMIT}`)
    .toInt(),
];
export const optionalSearch = (name = "search") =>
  query(name)
    .optional()
    .isString()
    .withMessage("Search must be text")
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search must be at most 100 characters");

export const optionalChoice = (name, values, message) =>
  query(name)
    .optional()
    .isString()
    .withMessage(message)
    .bail()
    .isIn(values)
    .withMessage(message);

export const optionalNumber = (name, label, max) =>
  query(name)
    .optional()
    .isString()
    .withMessage(`${label} must be a number`)
    .bail()
    .isFloat({ min: 0, max })
    .withMessage(
      `${label} must be a number between 0 and ${max.toLocaleString("en-US")}`,
    )
    .bail()
    .toFloat();

export const optionalCommaList = (name, label, maxItems = 10) =>
  query(name)
    .optional()
    .isString()
    .withMessage(`${label} must be a comma-separated list`)
    .bail()
    .isLength({ max: 300 })
    .withMessage(`${label} list is too long`)
    .bail()
    .customSanitizer((value) => parseCommaList(value, maxItems));

export const atLeast = (maxName, minName, message) =>
  query(maxName)
    .optional()
    .custom(
      (value, { req }) =>
        req.query[minName] === undefined ||
        Number(value) >= Number(req.query[minName]),
    )
    .withMessage(message);
