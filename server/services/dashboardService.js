import Contract from "../models/Contract.js";
import Project from "../models/Project.js";
import Proposal from "../models/Proposal.js";
import Review from "../models/Review.js";
import {
  CONTRACT_STATUSES,
  PROJECT_STATUSES,
  PROPOSAL_STATUSES,
} from "../utils/constants.js";

const ACTIVITY_LIMIT = 8;
const MONTHS_SHOWN = 6;

async function countByStatus(model, match, allStatuses) {
  const groups = await model.aggregate([
    { $match: match },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(allStatuses.map((status) => [status, 0]));
  groups.forEach(({ _id, count }) => {
    counts[_id] = count;
  });
  return counts;
}

const sumOf = (counts, keys = Object.keys(counts)) =>
  keys.reduce((total, key) => total + (counts[key] ?? 0), 0);

const JOIN_PROJECT = [
  {
    $lookup: {
      from: Project.collection.name,
      localField: "project",
      foreignField: "_id",
      as: "project",
    },
  },
  { $unwind: "$project" },
];

const newestFirst = (a, b) => b.date - a.date;

export async function getClientDashboard(user) {
  const clientId = user._id;

  const projectIds = await Project.distinct("_id", { client: clientId });
  const reviewedProjects = await Review.distinct("project", {
    client: clientId,
  });

  const [
    projects,
    contracts,
    proposals,
    awaitingReview,
    recentProposals,
    recentContracts,
  ] = await Promise.all([
    countByStatus(Project, { client: clientId }, PROJECT_STATUSES),
    countByStatus(Contract, { client: clientId }, CONTRACT_STATUSES),
    countByStatus(
      Proposal,
      { project: { $in: projectIds } },
      PROPOSAL_STATUSES,
    ),
    Contract.countDocuments({
      client: clientId,
      status: "completed",
      project: { $nin: reviewedProjects },
    }),
    Proposal.find({
      project: { $in: projectIds },
      status: { $ne: "withdrawn" },
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(ACTIVITY_LIMIT)
      .populate("project", "title")
      .populate("freelancer", "name"),
    Contract.find({ client: clientId })
      .sort({ updatedAt: -1, _id: -1 })
      .limit(ACTIVITY_LIMIT)
      .populate("project", "title")
      .populate("freelancer", "name"),
  ]);

  const recentActivity = [
    ...recentProposals.map((proposal) => ({
      type: "proposal_received",
      date: proposal.createdAt,
      projectTitle: proposal.project?.title ?? null,
      personName: proposal.freelancer?.name ?? null,
      path: proposal.project
        ? `/client/projects/${proposal.project._id}/proposals`
        : null,
    })),
    ...recentContracts.map((contract) => ({
      type: `contract_${contract.status}`,
      date: contract.updatedAt,
      projectTitle: contract.project?.title ?? null,
      personName: contract.freelancer?.name ?? null,
      path: `/contracts/${contract._id}`,
    })),
  ]
    .sort(newestFirst)
    .slice(0, ACTIVITY_LIMIT);

  return {
    stats: {
      totalProjects: sumOf(projects),
      openProjects: projects.open,
      activeContracts: contracts.active + contracts.delivered,
      completedProjects: projects.completed,
      proposalsReceived: sumOf(proposals, ["pending", "accepted", "rejected"]),
      pendingProposals: proposals.pending,
      awaitingApproval: contracts.delivered,
      awaitingReview,
    },
    projectStatus: projects,
    contractStatus: contracts,
    proposalStatus: proposals,
    recentActivity,
  };
}

async function getMonthlyEarnings(freelancerId) {
  const now = new Date();
  const since = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS_SHOWN - 1), 1),
  );

  const groups = await Contract.aggregate([
    {
      $match: {
        freelancer: freelancerId,
        status: "completed",
        completionDate: { $gte: since },
      },
    },
    ...JOIN_PROJECT,
    { $match: { "project.budgetType": "fixed" } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$completionDate" } },
        total: { $sum: "$agreedBudget" },
      },
    },
  ]);
  const totals = Object.fromEntries(
    groups.map(({ _id, total }) => [_id, total]),
  );

  return Array.from({ length: MONTHS_SHOWN }, (_, index) => {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() - (MONTHS_SHOWN - 1 - index),
        1,
      ),
    );
    const month = date.toISOString().slice(0, 7); // "2026-12"
    return { month, total: totals[month] ?? 0 };
  });
}

async function getEarningsTotals(freelancerId) {
  const groups = await Contract.aggregate([
    {
      $match: {
        freelancer: freelancerId,
        status: { $in: ["active", "delivered", "completed"] },
      },
    },
    ...JOIN_PROJECT,
    {
      $group: {
        _id: { status: "$status", budgetType: "$project.budgetType" },
        total: { $sum: "$agreedBudget" },
        count: { $sum: 1 },
      },
    },
  ]);

  const totals = {
    earnedFixed: 0,
    inProgressFixed: 0,
    hourlyCompleted: 0,
    hourlyInProgress: 0,
  };
  groups.forEach(({ _id, total, count }) => {
    const inProgress = _id.status !== "completed";
    if (_id.budgetType === "fixed") {
      totals[inProgress ? "inProgressFixed" : "earnedFixed"] += total;
    } else {
      totals[inProgress ? "hourlyInProgress" : "hourlyCompleted"] += count;
    }
  });
  return totals;
}

export async function getFreelancerDashboard(user) {
  const freelancerId = user._id;

  const [
    proposals,
    contracts,
    earningsTotals,
    monthly,
    recentProposals,
    recentContracts,
  ] = await Promise.all([
    countByStatus(Proposal, { freelancer: freelancerId }, PROPOSAL_STATUSES),
    countByStatus(Contract, { freelancer: freelancerId }, CONTRACT_STATUSES),
    getEarningsTotals(freelancerId),
    getMonthlyEarnings(freelancerId),
    Proposal.find({ freelancer: freelancerId })
      .sort({ updatedAt: -1, _id: -1 })
      .limit(ACTIVITY_LIMIT)
      .populate({
        path: "project",
        select: "title client",
        populate: { path: "client", select: "name" },
      }),
    Contract.find({ freelancer: freelancerId })
      .sort({ updatedAt: -1, _id: -1 })
      .limit(ACTIVITY_LIMIT)
      .populate("project", "title")
      .populate("client", "name"),
  ]);

  const recentActivity = [
    ...recentProposals.map((proposal) => ({
      type: `proposal_${proposal.status}`,
      date: proposal.updatedAt,
      projectTitle: proposal.project?.title ?? null,
      personName: proposal.project?.client?.name ?? null,
      path: proposal.project ? `/projects/${proposal.project._id}` : null,
    })),
    ...recentContracts.map((contract) => ({
      type: `contract_${contract.status}`,
      date: contract.updatedAt,
      projectTitle: contract.project?.title ?? null,
      personName: contract.client?.name ?? null,
      path: `/contracts/${contract._id}`,
    })),
  ]
    .sort(newestFirst)
    .slice(0, ACTIVITY_LIMIT);

  return {
    stats: {
      totalProposals: sumOf(proposals),
      pendingProposals: proposals.pending,
      acceptedProposals: proposals.accepted,
      activeContracts: contracts.active + contracts.delivered,
      completedProjects: contracts.completed,
      averageRating: user.averageRating,
      reviewCount: user.reviewCount,
    },
    earnings: { ...earningsTotals, monthly },
    proposalStatus: proposals,
    contractStatus: contracts,
    recentActivity,
  };
}
