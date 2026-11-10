import { Router } from "express";
import {
  listFreelancers,
  getFreelancer,
} from "../controllers/userController.js";
import validate from "../middleware/validate.js";
import { mongoIdParam } from "../validators/commonValidators.js";
import { listFreelancersRules } from "../validators/userValidators.js";

const router = Router();

router.get("/freelancers", listFreelancersRules, validate, listFreelancers);
router.get(
  "/freelancers/:id",
  mongoIdParam("id", "freelancer id"),
  validate,
  getFreelancer,
);

export default router;
