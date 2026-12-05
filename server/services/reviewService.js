import Contract from "../models/Contract.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import runInTransaction from "../utils/runInTransaction.js";

const roundToTwo = (number) => Math.round(number * 100) / 100;

const alreadyReviewedError = () =>
  new AppError("You have already reviewed this project", 409);

export async function recalculateFreelancerRating(freelancerId, session) {
  const [stats] = await Review.aggregate([
    { $match: { freelancer: freelancerId } },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]).session(session);

  await User.updateOne(
    { _id: freelancerId },
    {
      averageRating: stats ? roundToTwo(stats.average) : 0,
      reviewCount: stats ? stats.count : 0,
    },
    { session },
  );
}

export async function createReview({ contractId, rating, comment }, user) {
  const contract = await Contract.findById(contractId);
  if (!contract) throw new AppError("Contract not found", 404);

  if (!contract.client.equals(user._id)) {
    throw new AppError("You can only review freelancers you hired", 403);
  }
  if (contract.status !== "completed") {
    throw new AppError("You can only review a completed project", 409);
  }

  if (await Review.exists({ project: contract.project })) {
    throw alreadyReviewedError();
  }

  try {
    return await runInTransaction(async (session) => {
      const [review] = await Review.create(
        [
          {
            project: contract.project,
            client: contract.client,
            freelancer: contract.freelancer,
            rating,
            comment,
          },
        ],
        { session },
      );

      await recalculateFreelancerRating(contract.freelancer, session);
      return review;
    });
  } catch (error) {
    if (error.code === 11000) throw alreadyReviewedError();
    throw error;
  }
}
