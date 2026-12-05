import { Router } from "express";
import {
  submitReview,
  getFreelancerReviews,
  getGivenReviews,
  getAwaitingReview,
} from "../controllers/reviewController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import {
  createReviewRules,
  freelancerReviewsRules,
  myReviewListRules,
} from "../validators/reviewValidators.js";

const router = Router();

router.get(
  "/freelancer/:freelancerId",
  freelancerReviewsRules,
  validate,
  getFreelancerReviews,
);

router.use(protect, authorize("client"));

router.post("/", createReviewRules, validate, submitReview);
router.get("/given", myReviewListRules, validate, getGivenReviews);
router.get("/awaiting-review", myReviewListRules, validate, getAwaitingReview);

export default router;
