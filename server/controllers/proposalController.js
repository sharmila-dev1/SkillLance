import Project from "../models/Project.js";
import Proposal from "../models/Proposal.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import pick from "../utils/pick.js";
import { buildPagination, getPageParams } from "../utils/pagination.js";

// The ONLY fields a freelancer may set or edit. "status", "freelancer" and
// "project" are deliberately missing.
const WRITABLE_FIELDS = ["coverLetter", "proposedBudget", "estimatedDuration"];

// What a client may see about the freelancer who sent a proposal (no email)
const PUBLIC_FREELANCER_FIELDS =
  "name profileImage location bio skills hourlyRate experienceLevel averageRating reviewCount createdAt";

// A short project summary for the freelancer's own proposal list
const PROJECT_SUMMARY_FIELDS =
  "title category status budgetType budgetMin budgetMax client";

const NEWEST_FIRST = { createdAt: -1, _id: -1 };

const duplicateProposalError = () =>
  new AppError("You have already submitted a proposal for this project", 409);

// Loads a proposal and confirms the logged-in freelancer owns it.
const findOwnProposal = async (req) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) throw new AppError("Proposal not found", 404);
  if (!proposal.freelancer.equals(req.user._id)) {
    throw new AppError("You can only manage your own proposals", 403);
  }
  return proposal;
};

// POST /api/proposals  (freelancers only)
export const createProposal = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.body.project);
  if (!project) throw new AppError("Project not found", 404);
  if (project.status !== "open") {
    throw new AppError("This project is no longer accepting proposals", 409);
  }

  // Friendly duplicate check. A withdrawn proposal doesn't count, so the
  // freelancer may apply again. A rejected one does, so they can't spam.
  const existing = await Proposal.findOne({
    project: project._id,
    freelancer: req.user._id,
    status: { $in: ["pending", "accepted", "rejected"] },
  }).select("status");

  if (existing) {
    throw existing.status === "rejected"
      ? new AppError("Your previous proposal for this project was declined", 409)
      : duplicateProposalError();
  }

  let proposal;
  try {
    proposal = await Proposal.create({
      ...pick(req.body, WRITABLE_FIELDS),
      project: project._id,
      freelancer: req.user._id,
    });
  } catch (error) {
    // Two simultaneous requests can both pass the check above. The unique
    // index in MongoDB stops the second one, and we report it nicely.
    if (error.code === 11000) throw duplicateProposalError();
    throw error;
  }

  res.status(201).json({
    success: true,
    message: "Proposal submitted successfully",
    data: { proposal },
  });
});

// GET /api/proposals/my-proposals  (freelancers only)
export const getMyProposals = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPageParams(req.query);
  const filter = { freelancer: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.project) filter.project = req.query.project;

  const [proposals, total] = await Promise.all([
    Proposal.find(filter)
      .sort(NEWEST_FIRST)
      .skip(skip)
      .limit(limit)
      .populate({
        path: "project",
        select: PROJECT_SUMMARY_FIELDS,
        populate: { path: "client", select: "name" },
      }),
    Proposal.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: proposals,
    pagination: buildPagination({ page, limit, total }),
  });
});

// GET /api/proposals/project/:projectId  (the project's owner only)
export const getProjectProposals = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.projectId).select(
    "client"
  );
  if (!project) throw new AppError("Project not found", 404);
  if (!project.client.equals(req.user._id)) {
    throw new AppError("You can only view proposals on your own projects", 403);
  }

  const { page, limit, skip } = getPageParams(req.query);
  const filter = { project: project._id };
  if (req.query.status) filter.status = req.query.status;

  const [proposals, total] = await Promise.all([
    Proposal.find(filter)
      .sort(NEWEST_FIRST)
      .skip(skip)
      .limit(limit)
      .populate("freelancer", PUBLIC_FREELANCER_FIELDS),
    Proposal.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: proposals,
    pagination: buildPagination({ page, limit, total }),
  });
});

// PUT /api/proposals/:id  (owner only, pending proposals on open projects)
export const updateProposal = asyncHandler(async (req, res) => {
  const proposal = await findOwnProposal(req);

  if (proposal.status !== "pending") {
    throw new AppError("Only pending proposals can be edited", 409);
  }

  const project = await Project.findById(proposal.project).select("status");
  if (!project || project.status !== "open") {
    throw new AppError("This project is no longer open", 409);
  }

  const updates = pick(req.body, WRITABLE_FIELDS);
  if (Object.keys(updates).length === 0) {
    throw new AppError("No valid fields to update", 400);
  }

  // The status is re-checked INSIDE the update. If the client accepted this
  // proposal a moment ago, nothing matches and the edit is refused.
  const updated = await Proposal.findOneAndUpdate(
    { _id: proposal._id, status: "pending" },
    updates,
    { new: true, runValidators: true }
  );
  if (!updated) throw new AppError("Only pending proposals can be edited", 409);

  res.json({
    success: true,
    message: "Proposal updated successfully",
    data: { proposal: updated },
  });
});

// PATCH /api/proposals/:id/withdraw  (owner only, pending proposals)
export const withdrawProposal = asyncHandler(async (req, res) => {
  const proposal = await findOwnProposal(req);

  if (proposal.status !== "pending") {
    throw new AppError("Only pending proposals can be withdrawn", 409);
  }

  const updated = await Proposal.findOneAndUpdate(
    { _id: proposal._id, status: "pending" },
    { status: "withdrawn" },
    { new: true }
  );
  if (!updated) {
    throw new AppError("Only pending proposals can be withdrawn", 409);
  }

  res.json({
    success: true,
    message: "Proposal withdrawn",
    data: { proposal: updated },
  });
});