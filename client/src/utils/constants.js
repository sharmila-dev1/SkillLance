export const CATEGORIES = [
  "Web Development",
  "UI/UX Design",
  "Mobile App Development",
  "Content Writing",
  "Digital Marketing",
  "Data Entry",
];

export const ROLE_OPTIONS = [
  {
    value: "client",
    title: "I want to hire",
    description: "Post projects and hire freelancers.",
  },
  {
    value: "freelancer",
    title: "I want to work",
    description: "Find projects and send proposals.",
  },
];

export const EXPERIENCE_OPTIONS = [
  { value: "entry", label: "Entry level" },
  { value: "intermediate", label: "Intermediate" },
  { value: "expert", label: "Expert" },
];

export const EXPERIENCE_LABELS = Object.fromEntries(
  EXPERIENCE_OPTIONS.map(({ value, label }) => [value, label]),
);

export const BUDGET_TYPE_OPTIONS = [
  { value: "fixed", label: "Fixed price" },
  { value: "hourly", label: "Hourly rate" },
];

export const BUDGET_TYPE_LABELS = Object.fromEntries(
  BUDGET_TYPE_OPTIONS.map(({ value, label }) => [value, label]),
);

export const PROJECT_STATUS_LABELS = {
  open: "Open",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const PROPOSAL_STATUS_LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

const toOptions = (labels) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export const PROPOSAL_STATUS_OPTIONS = toOptions(PROPOSAL_STATUS_LABELS);
export const PROJECT_STATUS_OPTIONS = toOptions(PROJECT_STATUS_LABELS);

export const CONTRACT_STATUS_LABELS = {
  active: "Active",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const CONTRACT_STATUS_OPTIONS = toOptions(CONTRACT_STATUS_LABELS);
export const CONTACT_EMAIL = "hello@skilllance.example";
