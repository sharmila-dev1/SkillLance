import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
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
