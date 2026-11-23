import Contract from "../models/Contract.js";
import Project from "../models/Project.js";
import AppError from "../utils/AppError.js";
import runInTransaction from "../utils/runInTransaction.js";

const TRANSITIONS = {
  delivered: {
    from: ["active"],
    actors: ["freelancer"],
    denied: "Only the freelancer can mark work as delivered",
  },
  completed: {
    from: ["delivered"],
    actors: ["client"],
    denied: "Only the client can approve the work",
  },

  active: {
    from: ["delivered"],
    actors: ["client"],
    denied: "Only the client can request a revision",
  },
  cancelled: {
    from: ["active"],
    actors: ["client", "freelancer"],
    denied: "Only the client or the freelancer can cancel this contract",
  },
};

const PROJECT_STATUS_FOR = { completed: "completed", cancelled: "cancelled" };

export const CONTRACT_TARGET_STATUSES = Object.keys(TRANSITIONS);

export function getParty(contract, user) {
  if (contract.client.equals(user._id)) return "client";
  if (contract.freelancer.equals(user._id)) return "freelancer";
  return null;
}

export async function changeContractStatus(contractId, newStatus, user) {
  const rule = TRANSITIONS[newStatus];
  if (!rule) throw new AppError("Invalid contract status", 400);

  return runInTransaction(async (session) => {
    const contract = await Contract.findById(contractId).session(session);
    if (!contract) throw new AppError("Contract not found", 404);

    const party = getParty(contract, user);
    if (!party) throw new AppError("You are not part of this contract", 403);
    if (!rule.actors.includes(party)) throw new AppError(rule.denied, 403);

    if (!rule.from.includes(contract.status)) {
      throw new AppError(
        `A ${contract.status} contract cannot be changed to ${newStatus}`,
        409,
      );
    }

    const changes = { status: newStatus };
    if (newStatus === "completed") changes.completionDate = new Date();

    const updated = await Contract.findOneAndUpdate(
      { _id: contract._id, status: { $in: rule.from } },
      changes,
      { new: true, session },
    );
    if (!updated) {
      throw new AppError(
        "This contract was just updated. Please refresh.",
        409,
      );
    }

    const projectStatus = PROJECT_STATUS_FOR[newStatus];
    if (projectStatus) {
      const project = await Project.findOneAndUpdate(
        { _id: contract.project, status: "in_progress" },
        { status: projectStatus },
        { session },
      );
      if (!project) throw new AppError("The project is not in progress", 409);
    }

    return updated;
  });
}
