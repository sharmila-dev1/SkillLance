import { env } from "../config/env.js";
import AppError from "../utils/appError.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export default function originCheck(req, res, next) {
  const origin = req.get("origin");
  if (
    !SAFE_METHODS.has(req.method) &&
    origin &&
    !env.clientUrls.includes(origin)
  ) {
    return next(new AppError("Request origin not allowed", 403));
  }
  next();
}
