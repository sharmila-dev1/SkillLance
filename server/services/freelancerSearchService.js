import { anyOfIgnoreCase, containsPattern } from "../utils/queryHelpers.js";

export function buildFreelancerFilter(query) {
  const filter = { role: "freelancer" };

  if (query.search) {
    const pattern = containsPattern(query.search);
    filter.$or = [{ name: pattern }, { bio: pattern }, { skills: pattern }];
  }

  if (query.experienceLevel) filter.experienceLevel = query.experienceLevel;
  if (query.skills?.length) filter.skills = anyOfIgnoreCase(query.skills);

  if (query.minRate !== undefined || query.maxRate !== undefined) {
    filter.hourlyRate = { $gt: 0 };
    if (query.minRate !== undefined) filter.hourlyRate.$gte = query.minRate;
    if (query.maxRate !== undefined) filter.hourlyRate.$lte = query.maxRate;
  }

  return filter;
}
