import Contract from "../models/Contract.js";
import AppError from "../utils/appError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildPagination, getPageParams } from "../utils/pagination.js";
import { changeContractStatus, getParty } from "../services/contractService.js";
import Review from "../models/Review.js";

const CLIENT_FIELDS = "name profileImage location createdAt";
const FREELANCER_FIELDS =
  "name profileImage location skills hourlyRate experienceLevel averageRating reviewCount";
const PROJECT_SUMMARY_FIELDS =
  "title category status budgetType budgetMin budgetMax deadline";
const PROJECT_DETAIL_FIELDS = `${PROJECT_SUMMARY_FIELDS} description requiredSkills experienceLevel`;

// GET /api/contracts/my-contracts
export const getMyContracts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPageParams(req.query);

  const filter =
    req.user.role === "client"
      ? { client: req.user._id }
      : { freelancer: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [contracts, total] = await Promise.all([
    Contract.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("project", PROJECT_SUMMARY_FIELDS)
      .populate("client", CLIENT_FIELDS)
      .populate("freelancer", FREELANCER_FIELDS),
    Contract.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: contracts,
    pagination: buildPagination({ page, limit, total }),
  });
});

// GET /api/contracts/:id
export const getContract = asyncHandler(async (req, res) => {
  const contract = await Contract.findById(req.params.id);
  if (!contract) throw new AppError("Contract not found", 404);

  if (!getParty(contract, req.user)) {
    throw new AppError("You are not part of this contract", 403);
  }

  const review = await Review.findOne({ project: contract.project });

  await contract.populate([
    { path: "project", select: PROJECT_DETAIL_FIELDS },
    { path: "client", select: CLIENT_FIELDS },
    { path: "freelancer", select: FREELANCER_FIELDS },
    {
      path: "acceptedProposal",
      select: "coverLetter proposedBudget estimatedDuration createdAt",
    },
  ]);

  res.json({ success: true, data: { contract, review } });
});

// PATCH /api/contracts/:id/status
export const updateContractStatus = asyncHandler(async (req, res) => {
  const contract = await changeContractStatus(
    req.params.id,
    req.body.status,
    req.user,
  );

  res.json({
    success: true,
    message: `Contract is now ${contract.status}`,
    data: { contract },
  });
});
