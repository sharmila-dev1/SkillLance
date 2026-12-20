import { getSafeUrl } from "./url.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email) {
  if (!email.trim()) return "Email is required";
  if (!EMAIL_PATTERN.test(email.trim()))
    return "Please enter a valid email address";
  return undefined;
}

function validatePassword(password) {
  if (!password) return "Password is required";
  if (password.length < 8 || password.length > 72) {
    return "Password must be between 8 and 72 characters";
  }
  if (!/[A-Za-z]/.test(password))
    return "Password must contain at least one letter";
  if (!/\d/.test(password)) return "Password must contain at least one number";
  return undefined;
}

const withoutEmpty = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export function validateLogin({ email, password }) {
  return withoutEmpty({
    email: validateEmail(email),

    password: password ? undefined : "Password is required",
  });
}

export function validateRegister({
  name,
  email,
  password,
  confirmPassword,
  role,
}) {
  const trimmedName = name.trim();
  return withoutEmpty({
    name:
      trimmedName.length < 2 || trimmedName.length > 60
        ? "Name must be between 2 and 60 characters"
        : undefined,
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword:
      confirmPassword !== password ? "Passwords do not match" : undefined,
    role: role ? undefined : "Please choose how you want to use SkillLance",
  });
}

export function validateProposal({
  coverLetter,
  proposedBudget,
  estimatedDuration,
}) {
  const letter = coverLetter.trim();
  const budget = proposedBudget.trim();
  const duration = estimatedDuration.trim();

  const budgetInvalid =
    !/^\d+(\.\d+)?$/.test(budget) ||
    Number(budget) < 1 ||
    Number(budget) > 1000000;
  const durationInvalid =
    !/^\d+$/.test(duration) || Number(duration) < 1 || Number(duration) > 730;

  return withoutEmpty({
    coverLetter:
      letter.length < 50 || letter.length > 3000
        ? "Cover letter must be between 50 and 3000 characters"
        : undefined,
    proposedBudget: budgetInvalid
      ? "Enter a number between 1 and 1,000,000"
      : undefined,
    estimatedDuration: durationInvalid
      ? "Enter a whole number of days between 1 and 730"
      : undefined,
  });
}

// Projects

const isAmount = (text) =>
  /^\d+(\.\d+)?$/.test(text) && Number(text) >= 1 && Number(text) <= 1000000;

export function validateProject(values, minDeadline) {
  const title = values.title.trim();
  const description = values.description.trim();
  const budgetMin = String(values.budgetMin).trim();
  const budgetMax = String(values.budgetMax).trim();

  let budgetMaxError;
  if (!isAmount(budgetMax)) {
    budgetMaxError = "Enter a number between 1 and 1,000,000";
  } else if (isAmount(budgetMin) && Number(budgetMax) < Number(budgetMin)) {
    budgetMaxError = "Maximum must be at least the minimum";
  }

  return withoutEmpty({
    title:
      title.length < 5 || title.length > 100
        ? "Title must be between 5 and 100 characters"
        : undefined,
    description:
      description.length < 30 || description.length > 5000
        ? "Description must be between 30 and 5000 characters"
        : undefined,
    category: values.category ? undefined : "Please choose a category",
    requiredSkills:
      values.requiredSkills.length < 1 || values.requiredSkills.length > 15
        ? "Add between 1 and 15 required skills"
        : undefined,
    budgetType: values.budgetType ? undefined : "Please choose a budget type",
    budgetMin: isAmount(budgetMin)
      ? undefined
      : "Enter a number between 1 and 1,000,000",
    budgetMax: budgetMaxError,
    experienceLevel: values.experienceLevel
      ? undefined
      : "Please choose an experience level",
    deadline:
      values.deadline && minDeadline && values.deadline < minDeadline
        ? "Deadline must be in the future"
        : undefined,
  });
}

// Profile

function validateOptionalUrl(value) {
  const text = value.trim();
  if (!text) return undefined;
  if (text.length > 500 || !getSafeUrl(text)) {
    return "Enter a full link starting with http:// or https://";
  }
  return undefined;
}

export function validateProfile(values, isFreelancer) {
  const name = values.name.trim();
  const rate = values.hourlyRate.trim();

  return withoutEmpty({
    name:
      name.length < 2 || name.length > 60
        ? "Name must be between 2 and 60 characters"
        : undefined,
    location:
      values.location.trim().length > 100
        ? "Location must be at most 100 characters"
        : undefined,
    bio:
      values.bio.trim().length > 1000
        ? "Bio must be at most 1000 characters"
        : undefined,
    profileImage: validateOptionalUrl(values.profileImage),
    ...(isFreelancer && {
      hourlyRate:
        rate && (!/^\d+(\.\d+)?$/.test(rate) || Number(rate) > 10000)
          ? "Enter a number between 0 and 10,000"
          : undefined,
      skills:
        values.skills.length > 15 ? "You can list up to 15 skills" : undefined,
    }),
  });
}

export function validatePortfolio(items) {
  const errors = {};
  items.forEach((item, index) => {
    const title = item.title.trim();
    const itemErrors = withoutEmpty({
      title:
        title.length < 1 || title.length > 100
          ? "Title must be between 1 and 100 characters"
          : undefined,
      description:
        item.description.trim().length > 1000
          ? "Description must be at most 1000 characters"
          : undefined,
      projectUrl: validateOptionalUrl(item.projectUrl),
    });
    if (Object.keys(itemErrors).length > 0) errors[index] = itemErrors;
  });
  return errors;
}

// password change

export function validatePasswordChange({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  return withoutEmpty({
    currentPassword: currentPassword
      ? undefined
      : "Current password is required",
    newPassword:
      validatePassword(newPassword) ??
      (newPassword === currentPassword
        ? "New password must be different from the current one"
        : undefined),
    confirmPassword:
      confirmPassword !== newPassword ? "Passwords do not match" : undefined,
  });
}

// Contact form

export function validateContact({ name, email, subject, message }) {
  const trimmedName = name.trim();
  const text = message.trim();

  return withoutEmpty({
    name:
      trimmedName.length < 2 || trimmedName.length > 60
        ? "Name must be between 2 and 60 characters"
        : undefined,
    email: validateEmail(email),
    subject:
      subject.trim().length > 100
        ? "Subject must be at most 100 characters"
        : undefined,
    message:
      text.length < 20 || text.length > 1500
        ? "Message must be between 20 and 1500 characters"
        : undefined,
  });
}
