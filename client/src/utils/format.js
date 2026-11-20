const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-US");

export const formatCurrency = (amount) => currencyFormatter.format(amount ?? 0);

export const formatNumber = (value) => numberFormatter.format(value ?? 0);

export function formatBudget({ budgetType, budgetMin, budgetMax }) {
  const suffix = budgetType === "hourly" ? "/hr" : "";
  if (budgetMin === budgetMax) {
    return `${formatCurrency(budgetMin)}${suffix}`;
  }
  return `${formatCurrency(budgetMin)} – ${formatCurrency(budgetMax)}${suffix}`;
}

export function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function timeAgo(dateString) {
  const seconds = Math.round((new Date(dateString) - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];

  for (const [unit, unitSeconds] of units) {
    if (Math.abs(seconds) >= unitSeconds) {
      return formatter.format(Math.round(seconds / unitSeconds), unit);
    }
  }
  return "just now";
}

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export const formatDate = (dateString) =>
  dateString ? dateFormatter.format(new Date(dateString)) : "";

export const formatProposalBudget = (amount, budgetType) =>
  `${formatCurrency(amount)}${budgetType === "hourly" ? "/hr" : ""}`;

export const formatDuration = (days) =>
  `${days} ${days === 1 ? "day" : "days"}`;
