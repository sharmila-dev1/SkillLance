import Contract from "../models/Contract.js";
import Project from "../models/Project.js";
import Proposal from "../models/Proposal.js";
import AppError from "../utils/AppError.js";
import runInTransaction from "../utils/runInTransaction.js";

export async function acceptProposal(proposalId, user) {
  return runInTransaction(async (session) => {
    const proposal = await Proposal.findById(proposalId).session(session);
    if (!proposal) throw new AppError("Proposal not found", 404);

    const project = await Project.findById(proposal.project).session(session);
    if (!project) throw new AppError("Project not found", 404);

    if (!project.client.equals(user._id)) {
      throw new AppError(
        "You can only manage proposals on your own projects",
        403,
      );
    }

    const hiredProject = await Project.findOneAndUpdate(
      { _id: project._id, status: "open" },
      { status: "in_progress" },
      { new: true, session },
    );
    if (!hiredProject) {
      throw new AppError("This project is no longer open for hiring", 409);
    }

    const accepted = await Proposal.findOneAndUpdate(
      { _id: proposal._id, status: "pending" },
      { status: "accepted" },
      { new: true, session },
    );
    if (!accepted) {
      throw new AppError("Only pending proposals can be accepted", 409);
    }

    await Proposal.updateMany(
      { project: project._id, _id: { $ne: proposal._id }, status: "pending" },
      { status: "rejected" },
      { session },
    );

    const [contract] = await Contract.create(
      [
        {
          project: project._id,
          client: project.client,
          freelancer: proposal.freelancer,
          acceptedProposal: proposal._id,
          agreedBudget: proposal.proposedBudget, // copied, never typed by the client
        },
      ],
      { session },
    );

    return { proposal: accepted, contract };
  });
}

export async function rejectProposal(proposalId, user) {
  const proposal = await Proposal.findById(proposalId);
  if (!proposal) throw new AppError("Proposal not found", 404);

  const project = await Project.findById(proposal.project).select("client");
  if (!project) throw new AppError("Project not found", 404);
  if (!project.client.equals(user._id)) {
    throw new AppError(
      "You can only manage proposals on your own projects",
      403,
    );
  }

  const rejected = await Proposal.findOneAndUpdate(
    { _id: proposal._id, status: "pending" },
    { status: "rejected" },
    { new: true },
  );
  if (!rejected)
    throw new AppError("Only pending proposals can be declined", 409);

  return rejected;
}
