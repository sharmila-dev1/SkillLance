import { body } from "express-validator";
import { mongoIdParam, paginationRules } from "./commonValidators.js";

const scalarOnly = (value) => ["number", "string"].includes(typeof value);

export const createReviewRules = [
  body("contract")
    .isString()
    .withMessage("Contract is required")
    .bail()
    .isMongoId()
    .withMessage("Invalid contract id"),

  body("rating")
    .custom(scalarOnly)
    .withMessage("Rating must be a whole number from 1 to 5")
    .bail()
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be a whole number from 1 to 5")
    .bail()
    .toInt(),

  body("comment")
    .optional({ values: "null" })
    .isString()
    .withMessage("Comment must be text")
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Comment must be at most 1000 characters"),
];

export const freelancerReviewsRules = [
  mongoIdParam("freelancerId", "freelancer id"),
  ...paginationRules,
];

export const myReviewListRules = [...paginationRules];
