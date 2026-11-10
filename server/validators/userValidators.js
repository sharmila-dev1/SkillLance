import { EXPERIENCE_LEVELS } from "../models/User.js";
import {
  atLeast,
  optionalChoice,
  optionalCommaList,
  optionalNumber,
  optionalSearch,
  paginationRules,
} from "./commonValidators.js";

export const listFreelancersRules = [
  ...paginationRules,
  optionalSearch("search"),
  optionalChoice(
    "experienceLevel",
    EXPERIENCE_LEVELS,
    "Please choose a valid experience level",
  ),
  optionalNumber("minRate", "Minimum rate", 10000),
  optionalNumber("maxRate", "Maximum rate", 10000),
  atLeast(
    "maxRate",
    "minRate",
    "Maximum rate must be at least the minimum rate",
  ),
  optionalCommaList("skills", "Skills"),
  optionalChoice(
    "sort",
    ["rating", "newest", "rate_low", "rate_high"],
    "Sort must be rating, newest, rate_low or rate_high",
  ),
];
