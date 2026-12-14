import { describe, expect, it } from "vitest";
import { dateKey } from "./helpers";
import {
  validateBill,
  validateGoal,
  validateGoalContribution,
  validateLogin,
  validateTransaction,
} from "./validators";

describe("validateLogin", () => {
  it("requires valid email and 6+ char password in login mode", () => {
    const errors = validateLogin({ email: "bad", password: "123" }, "login");
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
    expect(errors.name).toBeUndefined();
  });

  it("enforces name and alphanumeric 8+ char password in register mode", () => {
    const errors = validateLogin({ name: "A", email: "user@example.com", password: "password" }, "register");
    expect(errors.name).toBeTruthy();
    expect(errors.password).toBeTruthy();
    expect(errors.email).toBeUndefined();
  });

  it("passes with valid register credentials", () => {
    const errors = validateLogin({ name: "Aarav", email: "aarav@example.com", password: "pass1234" }, "register");
    expect(errors).toEqual({});
  });
});

describe("validateTransaction", () => {
  it("rejects empty title, non-positive amount, and >2 decimals", () => {
    const errors = validateTransaction({
      title: " ",
      amount: "12.345",
      type: "expense",
      category: "Food",
      date: dateKey(new Date()),
    });
    expect(errors.title).toBeTruthy();
    expect(errors.amount).toBeTruthy();
  });

  it("rejects invalid category or out-of-range date", () => {
    const errors = validateTransaction({
      title: "Coffee",
      amount: "120",
      type: "expense",
      category: "InvalidCat",
      date: "1995-01-01",
    });
    expect(errors.category).toBeTruthy();
    expect(errors.date).toBeTruthy();
  });

  it("accepts a valid transaction", () => {
    const errors = validateTransaction({
      title: "Groceries",
      amount: "450.50",
      type: "expense",
      category: "Food",
      date: dateKey(new Date()),
    });
    expect(errors).toEqual({});
  });
});

describe("validateBill", () => {
  it("rejects fractional day, duplicate name, and non-positive amount", () => {
    const errors = validateBill(
      { name: "Netflix", amount: "0", day: "1.5", category: "Fun" },
      [{ id: 1, name: "netflix" }]
    );
    expect(errors.name).toBeTruthy();
    expect(errors.amount).toBeTruthy();
    expect(errors.day).toBeTruthy();
  });

  it("accepts a valid bill", () => {
    const errors = validateBill({ name: "Internet", amount: "799", day: "15", category: "Bills" }, []);
    expect(errors).toEqual({});
  });
});

describe("validateGoal & validateGoalContribution", () => {
  it("rejects saved > target and past target dates", () => {
    const errors = validateGoal({
      name: "Laptop",
      target: "50000",
      saved: "60000",
      date: "2020-01-01",
    });
    expect(errors.saved).toBeTruthy();
    expect(errors.date).toBeTruthy();
  });

  it("validates goal contributions", () => {
    expect(validateGoalContribution("")).toBeTruthy();
    expect(validateGoalContribution("10.123")).toBeTruthy();
    expect(validateGoalContribution("500")).toBe("");
  });
});
