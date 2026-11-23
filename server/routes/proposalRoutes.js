import { Router } from "express";
import {
  createProposal,
  getMyProposals,
  getProjectProposals,
  updateProposal,
  updateProposalStatus,
  withdrawProposal,
} from "../controllers/proposalController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { mongoIdParam } from "../validators/commonValidators.js";
import {
  createProposalRules,
  updateProposalRules,
  myProposalsRules,
  projectProposalsRules,
  proposalStatusRules,
} from "../validators/proposalValidators.js";

const router = Router();

// Every proposal route needs a logged-in user
router.use(protect);

// Freelancers
router.post(
  "/",
  authorize("freelancer"),
  createProposalRules,
  validate,
  createProposal,
);
router.get(
  "/my-proposals",
  authorize("freelancer"),
  myProposalsRules,
  validate,
  getMyProposals,
);
router.put(
  "/:id",
  authorize("freelancer"),
  updateProposalRules,
  validate,
  updateProposal,
);
router.patch(
  "/:id/withdraw",
  authorize("freelancer"),
  mongoIdParam("id", "proposal id"),
  validate,
  withdrawProposal,
);

// Clients (ownership of the project is checked inside the controller)
router.get(
  "/project/:projectId",
  authorize("client"),
  projectProposalsRules,
  validate,
  getProjectProposals,
);

router.patch(
  "/:id/status",
  authorize("client"),
  proposalStatusRules,
  validate,
  updateProposalStatus,
);

export default router;
