import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProvider } from "../context/AppContext";
import { TransactionForm } from "./TransactionForm";

function renderForm(props = {}) {
  const onDone = props.onDone || vi.fn();
  return {
    onDone,
    ...render(
      <AppProvider>
        <TransactionForm onDone={onDone} {...props} />
      </AppProvider>
    ),
  };
}

describe("TransactionForm", () => {
  it("shows validation errors when submitting empty/invalid transaction", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: /add transaction/i }));

    expect(screen.getByText(/enter a title/i)).toBeInTheDocument();
    expect(screen.getByText(/enter an amount above 0/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toHaveFocus();
  });

  it("validates title length and decimal precision", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/title/i), "A");
    await user.type(screen.getByLabelText(/amount/i), "10.999");
    await user.click(screen.getByRole("button", { name: /add transaction/i }));

    expect(screen.getByText(/at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/at most 2 decimal places/i)).toBeInTheDocument();
  });

  it("submits valid transaction and calls onDone", async () => {
    const user = userEvent.setup();
    const { onDone } = renderForm();

    await user.type(screen.getByLabelText(/title/i), "Campus lunch");
    await user.type(screen.getByLabelText(/amount/i), "145.50");
    await user.click(screen.getByRole("button", { name: /add transaction/i }));

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent(/transaction added/i);
  });
});
