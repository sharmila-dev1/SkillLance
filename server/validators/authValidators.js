import { body } from "express-validator";
import { ROLES } from "../models/User.js";

const emailRule = body("email")
  .isString()
  .withMessage("Email is required")
  .bail()
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage("Please enter a valid email address");

export const passwordRule = (name = "password") =>
  body(name)
    .isString()
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be between 8 and 72 characters")
    .matches(/[A-Za-z]/)
    .withMessage("Password must contain at least one letter")
    .matches(/\d/)
    .withMessage("Password must contain at least one number");

export const registerRules = [
  body("name")
    .isString()
    .withMessage("Name is required")
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must be between 2 and 60 characters"),
  emailRule,
  passwordRule("password"),
  body("role")
    .isIn(ROLES)
    .withMessage("Role must be either client or freelancer"),
];

export const loginRules = [
  emailRule,
  body("password")
    .isString()
    .withMessage("Password is required")
    .bail()
    .notEmpty()
    .withMessage("Password is required"),
];
