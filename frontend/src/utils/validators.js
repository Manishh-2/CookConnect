const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NUMBER_OR_SYMBOL_REGEX = /[0-9]|[^A-Za-z0-9\s]/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {};
  if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (!NUMBER_OR_SYMBOL_REGEX.test(password)) {
    errors.password = "Password must include at least one number or symbol";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}

export function validateForgotPassword({ email }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  return errors;
}

export function validateResetPassword({ token, newPassword, confirmPassword }) {
  const errors = {};
  if (!token.trim()) {
    errors.token = "Reset token is required";
  }
  if (newPassword.length < 8) {
    errors.newPassword = "Password must be at least 8 characters";
  } else if (newPassword.length > 72) {
    errors.newPassword = "Password must be at most 72 characters";
  } else if (!NUMBER_OR_SYMBOL_REGEX.test(newPassword)) {
    errors.newPassword = "Password must include at least one number or symbol";
  }
  if (confirmPassword !== newPassword) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}

export function validateChangePassword({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  const errors = {};
  if (!currentPassword) {
    errors.currentPassword = "Current password is required";
  }
  if (newPassword.length < 8) {
    errors.newPassword = "Password must be at least 8 characters";
  } else if (newPassword.length > 72) {
    errors.newPassword = "Password must be at most 72 characters";
  } else if (!NUMBER_OR_SYMBOL_REGEX.test(newPassword)) {
    errors.newPassword = "Password must include at least one number or symbol";
  } else if (currentPassword && currentPassword === newPassword) {
    errors.newPassword = "New password must be different from current password";
  }
  if (confirmPassword !== newPassword) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}

export const RECIPE_CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snacks",
  "Desserts",
];

export function validateRecipe({ title, category, cookTime, description }) {
  const errors = {};
  if (!title.trim() || title.trim().length < 2) {
    errors.title = "Title must be at least 2 characters";
  } else if (title.trim().length > 120) {
    errors.title = "Title must be at most 120 characters";
  }
  if (!RECIPE_CATEGORIES.includes(category)) {
    errors.category = "Choose a valid category";
  }
  if (!cookTime.trim() || cookTime.trim().length < 2) {
    errors.cookTime = "Cook time is required (e.g. 20 mins)";
  }
  if (!description.trim() || description.trim().length < 5) {
    errors.description = "Description must be at least 5 characters";
  }
  return errors;
}
