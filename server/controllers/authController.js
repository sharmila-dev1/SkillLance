import bcrypt from "bcryptjs";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  signToken,
  setAuthCookie,
  clearAuthCookie,
} from "../utils/authCookie.js";
import { SALT_ROUNDS } from "../utils/constants.js";

const DUMMY_HASH = bcrypt.hashSync("timing-equalizer", SALT_ROUNDS);

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (await User.exists({ email })) {
    throw new AppError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash, role });

  setAuthCookie(res, signToken(user._id));

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: { user },
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordMatches =
    (await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)) &&
    Boolean(user);
    
  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  setAuthCookie(res, signToken(user._id));

  res.json({
    success: true,
    message: "Logged in successfully",
    data: { user },
  });
});

// POST /api/auth/logout
export const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logged out successfully" });
};

// GET /api/auth/me
export const getMe = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};
