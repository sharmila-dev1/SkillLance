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
    role: role ? undefined : "Please choose how you want to use FreelanceHub",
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
