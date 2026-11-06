import { Router } from "express";
import {
  createProject,
  listProjects,
  getProject,
  getMyProjects,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { mongoIdParam } from "../validators/commonValidators.js";
import {
  createProjectRules,
  updateProjectRules,
  listProjectsRules,
  myProjectsRules,
} from "../validators/projectValidators.js";

const router = Router();
const projectId = mongoIdParam("id", "project id");

// Public
router.get("/", listProjectsRules, validate, listProjects);
router.get("/:id", projectId, validate, getProject);

// Clients only
router.get(
  "/client/my-projects",
  protect,
  authorize("client"),
  myProjectsRules,
  validate,
  getMyProjects,
);
router.post(
  "/",
  protect,
  authorize("client"),
  createProjectRules,
  validate,
  createProject,
);
router.put(
  "/:id",
  protect,
  authorize("client"),
  updateProjectRules,
  validate,
  updateProject,
);
router.delete(
  "/:id",
  protect,
  authorize("client"),
  projectId,
  validate,
  deleteProject,
);

export default router;
