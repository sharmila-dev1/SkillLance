import { body } from "express-validator";
import { CONTRACT_STATUSES } from "../utils/constants.js";
import {
  mongoIdParam,
  optionalChoice,
  paginationRules,
} from "./commonValidators.js";
import { CONTRACT_TARGET_STATUSES } from "../services/contractService.js";

export const contractIdRules = [mongoIdParam("id", "contract id")];

export const myContractsRules = [
  ...paginationRules,
  optionalChoice("status", CONTRACT_STATUSES, "Invalid contract status"),
];

export const changeContractStatusRules = [
  mongoIdParam("id", "contract id"),
  body("status")
    .isString()
    .withMessage("Status is required")
    .bail()
    .isIn(CONTRACT_TARGET_STATUSES)
    .withMessage(
      `Status must be one of: ${CONTRACT_TARGET_STATUSES.join(", ")}`,
    ),
];
