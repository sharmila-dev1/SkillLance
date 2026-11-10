import Project from "../models/Project.js";
import Proposal from "../models/Proposal.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import pick from "../utils/pick.js";
import { buildPagination, getPageParams } from "../utils/pagination.js";
import { buildProjectFilter } from "../services/projectSearchService.js";

const WRITABLE_FIELDS = [
  "title",
  "description",
  "category",
  "requiredSkills",
  "budgetType",
  "budgetMin",
  "budgetMax",
  "experienceLevel",
  "deadline",
];

const PUBLIC_CLIENT_FIELDS = "name profileImage location createdAt";

const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  budget_high: { budgetMax: -1, _id: -1 },
  budget_low: { budgetMin: 1, _id: 1 },
};

const sanitizeProjectData = (body) => {
  const data = pick(body, WRITABLE_FIELDS);
  if (data.requiredSkills) {
    data.requiredSkills = [...new Set(data.requiredSkills)]; // remove duplicates
  }
  if ("deadline" in data && !data.deadline) data.deadline = null; // clear it
  return data;
};

const findOwnedProject = async (req) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found", 404);
  if (!project.client.equals(req.user._id)) {
    throw new AppError("You can only manage your own projects", 403);
  }
  return project;
};

// POST /api/projects
export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...sanitizeProjectData(req.body),
    client: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Project posted successfully",
    data: { project },
  });
});

// GET /api/projects
export const listProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPageParams(req.query);
  const sort = SORT_OPTIONS[req.query.sort] ?? SORT_OPTIONS.newest;
  const filter = buildProjectFilter(req.query);

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("client", PUBLIC_CLIENT_FIELDS),
    Project.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: projects,
    pagination: buildPagination({ page, limit, total }),
  });
});

// GET /api/projects/:id  (public)
export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate(
    "client",
    PUBLIC_CLIENT_FIELDS,
  );
  if (!project) throw new AppError("Project not found", 404);

  res.json({ success: true, data: { project } });
});

// GET /api/projects/client/my-projects  (clients only)
export const getMyProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPageParams(req.query);
  const filter = { client: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [projects, total] = await Promise.all([
    Project.find(filter).sort(SORT_OPTIONS.newest).skip(skip).limit(limit),
    Project.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: projects,
    pagination: buildPagination({ page, limit, total }),
  });
});

// PUT /api/projects/:id  (owner only, open projects only)
export const updateProject = asyncHandler(async (req, res) => {
  const project = await findOwnedProject(req);

  if (project.status !== "open") {
    throw new AppError("Only open projects can be edited", 409);
  }

  const updates = sanitizeProjectData(req.body);
  if (Object.keys(updates).length === 0) {
    throw new AppError("No valid fields to update", 400);
  }

  project.set(updates);
  await project.save();

  res.json({
    success: true,
    message: "Project updated successfully",
    data: { project },
  });
});

// DELETE /api/projects/:id  (owner only, open projects only)
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await findOwnedProject(req);

  if (project.status !== "open") {
    throw new AppError("Only open projects can be deleted", 409);
  }

  const deleted = await Project.findOneAndDelete({
    _id: project._id,
    status: "open",
  });
  if (!deleted) throw new AppError("Only open projects can be deleted", 409);

  await Proposal.deleteMany({ project: project._id });

  res.json({ success: true, message: "Project deleted successfully" });
});
