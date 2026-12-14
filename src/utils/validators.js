import { CATEGORIES, dateKey } from "./helpers";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidTwoDecimalPositive(raw, max) {
  if (raw === "" || raw === null || raw === undefined) return { ok: false, reason: "missing" };
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return { ok: false, reason: "positive" };
  if (num > max) return { ok: false, reason: "max" };
  if (Math.round(num * 100) !== num * 100) return { ok: false, reason: "decimals" };
  return { ok: true, value: num };
}

function isValidCalendarDate(str) {
  if (!DATE_RE.test(str)) return false;
  const [y, m, d] = str.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function validateLogin(form, mode = "login") {
  const errors = {};
  const name = (form.name || "").trim();
  const email = (form.email || "").trim();
  const password = form.password || "";

  if (mode === "register") {
    if (!name) {
      errors.name = "Enter your name.";
    } else if (name.length < 2) {
      errors.name = "Name must be at least 2 characters.";
    } else if (name.length > 50) {
      errors.name = "Name must be 50 characters or fewer.";
    } else if (!/[a-zA-Z]/.test(name)) {
      errors.name = "Name must include at least one letter.";
    }
  }

  if (!email) {
    errors.email = "Enter your email address.";
  } else if (email.length > 100 || !EMAIL_RE.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Enter your password.";
  } else if (mode === "register") {
    if (password.length < 8) {
      errors.password = "Use at least 8 characters.";
    } else if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      errors.password = "Include at least one letter and one number.";
    }
  } else if (password.length < 6) {
    errors.password = "Use at least 6 characters.";
  }

  return errors;
}

export function validateTransaction(form) {
  const errors = {};
  const title = (form.title || "").trim();

  if (!title) {
    errors.title = "Enter a title.";
  } else if (title.length < 2) {
    errors.title = "Title must be at least 2 characters.";
  } else if (title.length > 80) {
    errors.title = "Title must be 80 characters or fewer.";
  }

  const amtCheck = isValidTwoDecimalPositive(form.amount, 10000000);
  if (!amtCheck.ok) {
    if (amtCheck.reason === "max") errors.amount = "Amount cannot exceed ₹1,00,00,000.";
    else if (amtCheck.reason === "decimals") errors.amount = "Use at most 2 decimal places.";
    else errors.amount = "Enter an amount above 0.";
  }

  if (!["expense", "income"].includes(form.type)) {
    errors.type = "Choose expense or income.";
  }

  if (!CATEGORIES.includes(form.category)) {
    errors.category = "Choose a valid category.";
  }

  if (!form.date) {
    errors.date = "Pick a date.";
  } else if (!isValidCalendarDate(form.date)) {
    errors.date = "Enter a valid date.";
  } else {
    const maxFuture = new Date();
    maxFuture.setFullYear(maxFuture.getFullYear() + 1);
    const maxKey = dateKey(maxFuture);
    if (form.date < "2000-01-01" || form.date > maxKey) {
      errors.date = "Date must be between 2000-01-01 and " + maxKey + ".";
    }
  }

  return errors;
}

export function validateBill(form, existingBills = []) {
  const errors = {};
  const name = (form.name || "").trim();

  if (!name) {
    errors.name = "Enter a bill name.";
  } else if (name.length < 2) {
    errors.name = "Bill name must be at least 2 characters.";
  } else if (name.length > 60) {
    errors.name = "Bill name must be 60 characters or fewer.";
  } else if (existingBills.some((b) => b.name.trim().toLowerCase() === name.toLowerCase())) {
    errors.name = "A bill with this name already exists.";
  }

  const amtCheck = isValidTwoDecimalPositive(form.amount, 10000000);
  if (!amtCheck.ok) {
    if (amtCheck.reason === "max") errors.amount = "Amount cannot exceed ₹1,00,00,000.";
    else if (amtCheck.reason === "decimals") errors.amount = "Use at most 2 decimal places.";
    else errors.amount = "Enter an amount above 0.";
  }

  const day = Number(form.day);
  if (form.day === "" || !Number.isInteger(day) || day < 1 || day > 28) {
    errors.day = "Enter a whole day from 1 to 28.";
  }

  if (!CATEGORIES.includes(form.category)) {
    errors.category = "Choose a valid category.";
  }

  return errors;
}

export function validateGoal(form) {
  const errors = {};
  const name = (form.name || "").trim();

  if (!name) {
    errors.name = "Enter a goal name.";
  } else if (name.length < 2) {
    errors.name = "Goal name must be at least 2 characters.";
  } else if (name.length > 60) {
    errors.name = "Goal name must be 60 characters or fewer.";
  }

  const targetCheck = isValidTwoDecimalPositive(form.target, 100000000);
  if (!targetCheck.ok) {
    if (targetCheck.reason === "max") errors.target = "Target cannot exceed ₹10,00,00,000.";
    else if (targetCheck.reason === "decimals") errors.target = "Use at most 2 decimal places.";
    else errors.target = "Enter a target amount above 0.";
  }

  const savedRaw = form.saved === "" || form.saved === undefined ? "0" : form.saved;
  const saved = Number(savedRaw);
  if (!Number.isFinite(saved) || saved < 0) {
    errors.saved = "Saved amount cannot be negative.";
  } else if (Math.round(saved * 100) !== saved * 100) {
    errors.saved = "Use at most 2 decimal places.";
  } else if (targetCheck.ok && saved > targetCheck.value) {
    errors.saved = "Already saved cannot exceed the target amount.";
  }

  if (form.date) {
    if (!isValidCalendarDate(form.date)) {
      errors.date = "Enter a valid target date.";
    } else if (form.date < dateKey(new Date())) {
      errors.date = "Target date must be today or in the future.";
    }
  }

  return errors;
}

export function validateGoalContribution(rawAmount) {
  const check = isValidTwoDecimalPositive(rawAmount, 100000000);
  if (!check.ok) {
    if (check.reason === "max") return "Amount cannot exceed ₹10,00,00,000.";
    if (check.reason === "decimals") return "Use at most 2 decimal places.";
    return "Enter an amount above 0.";
  }
  return "";
}
