import Contract from "../models/Contract.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildPagination, getPageParams } from "../utils/pagination.js";
import { createReview } from "../services/reviewService.js";

const NEWEST_FIRST = { createdAt: -1, _id: -1 };

const REVIEWER_FIELDS = "name profileImage";
const REVIEWED_FIELDS = "name profileImage";
const PROJECT_FIELDS = "title category";
const CONTRACT_PROJECT_FIELDS =
  "title category status budgetType budgetMin budgetMax";
const CONTRACT_FREELANCER_FIELDS = "name profileImage location";

// POST /api/reviews  (clients only;)
export const submitReview = asyncHandler(async (req, res) => {
  const review = await createReview(
    {
      contractId: req.body.contract,
      rating: req.body.rating,
      comment: req.body.comment ?? "",
    },
    req.user,
  );

  res.status(201).json({
    success: true,
    message: "Review submitted. Thank you!",
    data: { review },
  });
});

// GET /api/reviews/freelancer/:freelancerId  (public)
export const getFreelancerReviews = asyncHandler(async (req, res) => {
  const freelancer = await User.findOne({
    _id: req.params.freelancerId,
    role: "freelancer",
  }).select("averageRating reviewCount");
  if (!freelancer) throw new AppError("Freelancer not found", 404);

  const { page, limit, skip } = getPageParams(req.query);
  const filter = { freelancer: freelancer._id };

  const [reviews, total, grouped] = await Promise.all([
    Review.find(filter)
      .sort(NEWEST_FIRST)
      .skip(skip)
      .limit(limit)
      .populate("client", REVIEWER_FIELDS)
      .populate("project", PROJECT_FIELDS),
    Review.countDocuments(filter),
    Review.aggregate([
      { $match: filter },
      { $group: { _id: "$rating", count: { $sum: 1 } } },
    ]),
  ]);

  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  grouped.forEach(({ _id, count }) => {
    breakdown[_id] = count;
  });

  res.json({
    success: true,
    data: reviews,
    summary: {
      averageRating: freelancer.averageRating,
      reviewCount: freelancer.reviewCount,
      breakdown,
    },
    pagination: buildPagination({ page, limit, total }),
  });
});

// GET /api/reviews/given  (clients only: reviews you wrote)
export const getGivenReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPageParams(req.query);
  const filter = { client: req.user._id };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort(NEWEST_FIRST)
      .skip(skip)
      .limit(limit)
      .populate("freelancer", REVIEWED_FIELDS)
      .populate("project", PROJECT_FIELDS),
    Review.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: reviews,
    pagination: buildPagination({ page, limit, total }),
  });
});

// GET /api/reviews/awaiting-review  (clients only)

export const getAwaitingReview = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPageParams(req.query);

  const reviewedProjects = await Review.distinct("project", {
    client: req.user._id,
  });
  const filter = {
    client: req.user._id,
    status: "completed",
    project: { $nin: reviewedProjects },
  };

  const [contracts, total] = await Promise.all([
    Contract.find(filter)
      .sort({ completionDate: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("project", CONTRACT_PROJECT_FIELDS)
      .populate("freelancer", CONTRACT_FREELANCER_FIELDS),
    Contract.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: contracts,
    pagination: buildPagination({ page, limit, total }),
  });
});
