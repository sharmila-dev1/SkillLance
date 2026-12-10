import { Router } from "express";
import {
  listFreelancers,
  getFreelancer,
  getMyProfile,
  updateMyProfile,
  changePassword,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimiters.js";
import validate from "../middleware/validate.js";
import { mongoIdParam } from "../validators/commonValidators.js";
import {
  listFreelancersRules,
  updateProfileRules,
  changePasswordRules,
} from "../validators/userValidators.js";

const router = Router();

// Public
router.get("/freelancers", listFreelancersRules, validate, listFreelancers);
router.get(
  "/freelancers/:id",
  mongoIdParam("id", "freelancer id"),
  validate,
  getFreelancer,
);

// Your own account (any logged-in user)
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateProfileRules, validate, updateMyProfile);
router.put(
  "/me/password",
  protect,
  authLimiter,
  changePasswordRules,
  validate,
  changePassword,
);

export default router;
