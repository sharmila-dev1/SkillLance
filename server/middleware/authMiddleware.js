import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { AUTH_COOKIE } from "../utils/authCookie.js";

// Authentication
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) throw new AppError("Please log in to continue", 401);

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError("Your session has expired. Please log in again", 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError("This account no longer exists", 401);

  req.user = user;
  next();
});

// Authorization
export const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    }
    next();
  };
