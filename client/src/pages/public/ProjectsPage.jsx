import ListingPage from "../../components/browse/ListingPage.jsx";
import ProjectCard from "../../components/cards/ProjectCard.jsx";
import { getProjects } from "../../services/projectService.js";
import {
  BUDGET_TYPE_OPTIONS,
  CATEGORIES,
  EXPERIENCE_OPTIONS,
} from "../../utils/constants.js";

const FILTER_FIELDS = [
  {
    name: "category",
    label: "Category",
    type: "select",
    options: CATEGORIES.map((category) => ({
      value: category,
      label: category,
    })),
  },
  {
    name: "experienceLevel",
    label: "Experience level",
    type: "select",
    options: EXPERIENCE_OPTIONS,
  },
  {
    name: "budgetType",
    label: "Budget type",
    type: "select",
    options: BUDGET_TYPE_OPTIONS,
    hint: "Hourly and fixed budgets can't be compared directly.",
  },
  {
    name: "minBudget",
    label: "Minimum budget ($)",
    type: "number",
    max: 1000000,
  },
  {
    name: "maxBudget",
    label: "Maximum budget ($)",
    type: "number",
    max: 1000000,
  },
  {
    name: "skills",
    label: "Skills",
    type: "text",
    maxLength: 300,
    hint: "Separate with commas, e.g. React, CSS",
  },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "budget_high", label: "Budget: high to low" },
  { value: "budget_low", label: "Budget: low to high" },
];

const validateFilters = ({ minBudget, maxBudget }) =>
  minBudget !== "" && maxBudget !== "" && Number(maxBudget) < Number(minBudget)
    ? { maxBudget: "Maximum must be at least the minimum" }
    : {};

export default function ProjectsPage() {
  return (
    <ListingPage
      title="Browse projects"
      subtitle="Find open projects that match your skills."
      fetcher={getProjects}
      filterFields={FILTER_FIELDS}
      sortOptions={SORT_OPTIONS}
      validateFilters={validateFilters}
      renderItem={(project) => <ProjectCard project={project} />}
      noun={{ singular: "project", plural: "projects" }}
      searchPlaceholder="Search by title, description or skill"
      searchLabel="Search projects"
      emptyState={{
        title: "No open projects yet",
        message: "Check back soon, or post the first project yourself.",
        actionTo: "/register?role=client",
        actionLabel: "Post a project",
      }}
    />
  );
}
