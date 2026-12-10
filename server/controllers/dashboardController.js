import asyncHandler from "../utils/asyncHandler.js";
import {
  getClientDashboard,
  getFreelancerDashboard,
} from "../services/dashboardService.js";

// GET /api/dashboard/client
export const clientDashboard = asyncHandler(async (req, res) => {
  const data = await getClientDashboard(req.user);
  res.json({ success: true, data });
});

// GET /api/dashboard/freelancer
export const freelancerDashboard = asyncHandler(async (req, res) => {
  const data = await getFreelancerDashboard(req.user);
  res.json({ success: true, data });
});
