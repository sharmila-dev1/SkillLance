import Project from "../models/Project.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getPlatformStats = asyncHandler(async (req, res) => {
  const [freelancers, clients, openProjects, completedProjects] =
    await Promise.all([
      User.countDocuments({ role: "freelancer" }),
      User.countDocuments({ role: "client" }),
      Project.countDocuments({ status: "open" }),
      Project.countDocuments({ status: "completed" }),
    ]);

  res.json({
    success: true,
    data: { freelancers, clients, openProjects, completedProjects },
  });
});
