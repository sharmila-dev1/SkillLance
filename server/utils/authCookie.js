import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const AUTH_COOKIE = "token";

const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax",
};

export const signToken = (userId) =>
  jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: `${env.jwtExpiresDays}d`,
  });

export const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE, token, {
    ...cookieOptions,
    maxAge: env.jwtExpiresDays * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
};
