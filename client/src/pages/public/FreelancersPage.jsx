import ListingPage from "../../components/browse/ListingPage.jsx";
import FreelancerCard from "../../components/cards/FreelancerCard.jsx";
import { getFreelancers } from "../../services/userService.js";
import { EXPERIENCE_OPTIONS } from "../../utils/constants.js";

const FILTER_FIELDS = [
  {
    name: "experienceLevel",
    label: "Experience level",
    type: "select",
    options: EXPERIENCE_OPTIONS,
  },
  {
    name: "skills",
    label: "Skills",
    type: "text",
    maxLength: 300,
    hint: "Separate with commas, e.g. React, Figma",
  },
  { name: "minRate", label: "Minimum rate ($/hr)", type: "number", max: 10000 },
  { name: "maxRate", label: "Maximum rate ($/hr)", type: "number", max: 10000 },
];

const SORT_OPTIONS = [
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest members" },
  { value: "rate_low", label: "Rate: low to high" },
  { value: "rate_high", label: "Rate: high to low" },
];

const validateFilters = ({ minRate, maxRate }) =>
  minRate !== "" && maxRate !== "" && Number(maxRate) < Number(minRate)
    ? { maxRate: "Maximum must be at least the minimum" }
    : {};

export default function FreelancersPage() {
  return (
    <ListingPage
      title="Find freelancers"
      subtitle="Browse talented professionals and view their portfolios."
      fetcher={getFreelancers}
      filterFields={FILTER_FIELDS}
      sortOptions={SORT_OPTIONS}
      validateFilters={validateFilters}
      renderItem={(freelancer) => <FreelancerCard freelancer={freelancer} />}
      noun={{ singular: "freelancer", plural: "freelancers" }}
      searchPlaceholder="Search by name, bio or skill"
      searchLabel="Search freelancers"
      emptyState={{
        title: "No freelancers yet",
        message: "Create a profile and be among the first on SkillLance.",
        actionTo: "/register?role=freelancer",
        actionLabel: "Join as a freelancer",
      }}
    />
  );
}
