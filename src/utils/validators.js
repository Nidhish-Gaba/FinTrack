import { CATEGORIES, dateKey } from "./helpers";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLogin(form, mode = "login") {
  const errors = {};
  const name = (form.name || "").trim();
  const email = (form.email || "").trim();
  const password = form.password || "";

  if (mode === "register") {
    if (!name) errors.name = "Enter your name.";
    else if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  }

  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";

  if (!password) errors.password = "Enter your password.";
  else if (mode === "register" && password.length < 8) {
    errors.password = "Use at least 8 characters.";
  } else if (mode === "register" && (!/[a-zA-Z]/.test(password) || !/\d/.test(password))) {
    errors.password = "Include at least one letter and one number.";
  } else if (password.length < 6) {
    errors.password = "Use at least 6 characters.";
  }

  return errors;
}

export function validateTransaction(form) {
  const errors = {};
  const title = (form.title || "").trim();
  const amount = Number(form.amount);

  if (!title) errors.title = "Enter a title.";
  else if (title.length < 2) errors.title = "Title must be at least 2 characters.";
  else if (title.length > 80) errors.title = "Title must be 80 characters or fewer.";

  if (!(amount > 0)) errors.amount = "Enter an amount above 0.";
  else if (amount > 10000000) errors.amount = "Amount is too large.";
  else if (Math.round(amount * 100) !== amount * 100) errors.amount = "Use at most 2 decimal places.";

  if (!CATEGORIES.includes(form.category)) errors.category = "Choose a valid category.";

  if (!form.date) errors.date = "Pick a date.";
  else if (form.date < "2000-01-01") errors.date = "Date is too far in the past.";

  return errors;
}

export function validateBill(form, existingBills = []) {
  const errors = {};
  const name = (form.name || "").trim();
  const amount = Number(form.amount);
  const day = Number(form.day);

  if (!name) errors.name = "Enter a bill name.";
  else if (name.length < 2) errors.name = "Bill name must be at least 2 characters.";
  else if (existingBills.some((b) => b.name.trim().toLowerCase() === name.toLowerCase())) {
    errors.name = "A bill with this name already exists.";
  }

  if (!(amount > 0)) errors.amount = "Enter an amount above 0.";
  else if (Math.round(amount * 100) !== amount * 100) errors.amount = "Use at most 2 decimal places.";

  if (!Number.isInteger(day) || day < 1 || day > 28) {
    errors.day = "Enter a whole day from 1 to 28.";
  }

  return errors;
}

export function validateGoal(form) {
  const errors = {};
  const name = (form.name || "").trim();
  const target = Number(form.target);
  const saved = form.saved === "" ? 0 : Number(form.saved);

  if (!name) errors.name = "Enter a goal name.";
  else if (name.length < 2) errors.name = "Goal name must be at least 2 characters.";

  if (!(target > 0)) errors.target = "Enter a target amount above 0.";

  if (Number.isNaN(saved) || saved < 0) errors.saved = "Saved amount cannot be negative.";
  else if (target > 0 && saved > target) errors.saved = "Already saved cannot exceed the target amount.";

  if (form.date && form.date < dateKey(new Date())) {
    errors.date = "Target date must be today or in the future.";
  }

  return errors;
}

export function validateGoalContribution(rawAmount) {
  const amount = Number(rawAmount);
  if (!(amount > 0)) return "Enter an amount above 0.";
  if (Math.round(amount * 100) !== amount * 100) return "Use at most 2 decimal places.";
  return "";
}
