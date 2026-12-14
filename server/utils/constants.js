export const CATEGORIES = [
  "Web Development",
  "UI/UX Design",
  "Mobile App Development",
  "Content Writing",
  "Digital Marketing",
  "Data Entry",
];

export const BUDGET_TYPES = ["fixed", "hourly"];

export const PROJECT_STATUSES = [
  "open",
  "in_progress",
  "completed",
  "cancelled",
];

export const PROPOSAL_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "withdrawn",
];

export const CONTRACT_STATUSES = [
  "active",
  "delivered",
  "completed",
  "cancelled",
];

export const SALT_ROUNDS = process.env.NODE_ENV === "test" ? 4 : 12;
