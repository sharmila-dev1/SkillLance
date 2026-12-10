import { Router } from "express";
import {
  clientDashboard,
  freelancerDashboard,
} from "../controllers/dashboardController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/client", authorize("client"), clientDashboard);
router.get("/freelancer", authorize("freelancer"), freelancerDashboard);

export default router;
