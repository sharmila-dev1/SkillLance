import bcrypt from "bcryptjs";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { SALT_ROUNDS } from "../utils/constants.js";
import pick from "../utils/pick.js";
import { buildPagination, getPageParams } from "../utils/pagination.js";
import { buildFreelancerFilter } from "../services/freelancerSearchService.js";

const PUBLIC_LIST_FIELDS =
  "name profileImage bio location skills hourlyRate experienceLevel averageRating reviewCount createdAt";
const PUBLIC_PROFILE_FIELDS = `${PUBLIC_LIST_FIELDS} portfolio`;

const FREELANCER_SORTS = {
  rating: { averageRating: -1, reviewCount: -1, _id: -1 },
  newest: { createdAt: -1, _id: -1 },
  rate_low: { hourlyRate: 1, _id: 1 },
  rate_high: { hourlyRate: -1, _id: -1 },
};

const COMMON_PROFILE_FIELDS = ["name", "bio", "location", "profileImage"];
const FREELANCER_PROFILE_FIELDS = [
  "skills",
  "hourlyRate",
  "experienceLevel",
  "portfolio",
];
const PORTFOLIO_ITEM_FIELDS = [
  "title",
  "description",
  "projectUrl",
  "imageUrl",
];

const uniqueIgnoreCase = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const sanitizeProfileData = (body, role) => {
  const allowed =
    role === "freelancer"
      ? [...COMMON_PROFILE_FIELDS, ...FREELANCER_PROFILE_FIELDS]
      : COMMON_PROFILE_FIELDS;
  const data = pick(body, allowed);

  if (data.skills) data.skills = uniqueIgnoreCase(data.skills);

  if (data.portfolio) {
    data.portfolio = data.portfolio.map((item) =>
      pick(item, PORTFOLIO_ITEM_FIELDS),
    );
  }
  if (data.experienceLevel === "") data.experienceLevel = undefined;

  return data;
};

// GET /api/users/freelancers  (public)
export const listFreelancers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPageParams(req.query);
  const sort = FREELANCER_SORTS[req.query.sort] ?? FREELANCER_SORTS.rating;
  const filter = buildFreelancerFilter(req.query);

  const [freelancers, total] = await Promise.all([
    User.find(filter)
      .select(PUBLIC_LIST_FIELDS)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: freelancers,
    pagination: buildPagination({ page, limit, total }),
  });
});

// GET /api/users/freelancers/:id  (public)
export const getFreelancer = asyncHandler(async (req, res) => {
  const freelancer = await User.findOne({
    _id: req.params.id,
    role: "freelancer",
  }).select(PUBLIC_PROFILE_FIELDS);

  if (!freelancer) throw new AppError("Freelancer not found", 404);

  res.json({ success: true, data: { freelancer } });
});

// GET /api/users/me
export const getMyProfile = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

// PUT /api/users/me
export const updateMyProfile = asyncHandler(async (req, res) => {
  const updates = sanitizeProfileData(req.body, req.user.role);
  if (Object.keys(updates).length === 0) {
    throw new AppError("No valid fields to update", 400);
  }

  req.user.set(updates);
  await req.user.save();

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: { user: req.user },
  });
});

// PUT /api/users/me/password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+passwordHash");

  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new AppError("Your current password is incorrect", 400);
  }
  if (await bcrypt.compare(newPassword, user.passwordHash)) {
    throw new AppError(
      "Your new password must be different from the current one",
      400,
    );
  }

  user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.save();

  res.json({ success: true, message: "Password changed successfully" });
});
