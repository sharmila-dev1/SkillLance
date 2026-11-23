import { Router } from "express";
import {
  getMyContracts,
  getContract,
  updateContractStatus,
} from "../controllers/contractController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import {
  contractIdRules,
  myContractsRules,
  changeContractStatusRules,
} from "../validators/contractValidators.js";

const router = Router();

router.use(protect);

router.get("/my-contracts", myContractsRules, validate, getMyContracts);
router.get("/:id", contractIdRules, validate, getContract);
router.patch(
  "/:id/status",
  changeContractStatusRules,
  validate,
  updateContractStatus,
);

export default router;
