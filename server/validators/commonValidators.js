import { param, query } from "express-validator";
import { MAX_LIMIT } from "../utils/pagination.js";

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