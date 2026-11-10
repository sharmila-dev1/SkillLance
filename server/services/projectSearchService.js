import { anyOfIgnoreCase, containsPattern } from "../utils/queryHelpers.js";

export function buildProjectFilter(query) {
  const filter = { status: "open" };

  if (query.search) {
    const pattern = containsPattern(query.search);
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { requiredSkills: pattern },
    ];
  }

  if (query.category) filter.category = query.category;
  if (query.experienceLevel) filter.experienceLevel = query.experienceLevel;
  if (query.budgetType) filter.budgetType = query.budgetType;

  if (query.minBudget !== undefined)
    filter.budgetMax = { $gte: query.minBudget };
  if (query.maxBudget !== undefined)
    filter.budgetMin = { $lte: query.maxBudget };

  if (query.skills?.length)
    filter.requiredSkills = anyOfIgnoreCase(query.skills);

  return filter;
}
