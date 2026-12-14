import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AppProvider } from "../context/AppContext";
import { Login } from "../pages/Login";
import { Bills } from "../pages/Bills";
import { Goals } from "../pages/Goals";

function renderWithApp(ui) {
  return render(
    <MemoryRouter>
      <AppProvider>{ui}</AppProvider>
    </MemoryRouter>
  );
}

describe("Login form validation", () => {
  it("validates register mode fields and clears errors on input", async () => {
    const user = userEvent.setup();
    renderWithApp(<Login />);

    await user.click(screen.getByRole("button", { name: /new here\? create an account/i }));
    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(screen.getByText(/enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your email address/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your password/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^name/i), "Riya");
    expect(screen.queryByText(/enter your name/i)).not.toBeInTheDocument();
  });
});

describe("Bills form validation", () => {
  it("shows field-level errors and adds a valid bill", async () => {
    const user = userEvent.setup();
    renderWithApp(<Bills />);

    await user.click(screen.getByRole("button", { name: /add bill/i }));
    expect(screen.getByText(/enter a bill name/i)).toBeInTheDocument();
    expect(screen.getByText(/enter an amount above 0/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^name/i), "Fiber Internet");
    await user.type(screen.getByLabelText(/amount/i), "799");
    await user.click(screen.getByRole("button", { name: /add bill/i }));

    expect(screen.getByText("Fiber Internet")).toBeInTheDocument();
  });
});

describe("Goals form and GoalCard validation", () => {
  it("validates saved <= target and adds savings with contribution validation", async () => {
    const user = userEvent.setup();
    renderWithApp(<Goals />);

    await user.type(screen.getByLabelText(/goal name/i), "Emergency Fund");
    await user.type(screen.getByLabelText(/target amount/i), "5000");
    await user.clear(screen.getByLabelText(/already saved/i));
    await user.type(screen.getByLabelText(/already saved/i), "6000");
    await user.click(screen.getByRole("button", { name: /add goal/i }));

    expect(screen.getByText(/cannot exceed the target amount/i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/already saved/i));
    await user.type(screen.getByLabelText(/already saved/i), "1000");
    await user.click(screen.getByRole("button", { name: /add goal/i }));

    expect(screen.getByRole("heading", { name: "Emergency Fund" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /add savings/i }));
    expect(screen.getByText(/enter an amount above 0/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/amount to add/i), "500");
    await user.click(screen.getByRole("button", { name: /add savings/i }));
    expect(screen.getByText(/₹1,500 of ₹5,000/i)).toBeInTheDocument();
  });
});
