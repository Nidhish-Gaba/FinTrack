import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProvider } from "../context/AppContext";
import { ExchangeRates } from "./ExchangeRates";

function renderRates() {
  return render(
    <AppProvider>
      <ExchangeRates />
    </AppProvider>
  );
}

describe("ExchangeRates REST API integration", () => {
  it("shows loading indicator, renders converted rates, and supports search empty state", async () => {
    const user = userEvent.setup();
    let resolveFetch;
    globalThis.fetch = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    renderRates();
    expect(screen.getByRole("status")).toHaveTextContent(/loading live exchange rates/i);

    resolveFetch({
      ok: true,
      json: async () => ({
        amount: 1,
        base: "INR",
        date: "2026-12-11",
        rates: { USD: 0.012, EUR: 0.011 },
      }),
    });

    expect(await screen.findByText(/USD · US Dollar/i)).toBeInTheDocument();
    expect(screen.getByText(/EUR · Euro/i)).toBeInTheDocument();
    expect(screen.getByText(/Updated: 2026-12-11/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/filter currencies/i), "XYZ");
    expect(screen.getByText(/no currencies match/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /clear search/i }));
    expect(screen.getByText(/USD · US Dollar/i)).toBeInTheDocument();
  });

  it("displays error alert on failed fetch and retries cleanly", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          amount: 1,
          base: "INR",
          date: "2026-12-11",
          rates: { GBP: 0.0095 },
        }),
      });

    renderRates();

    expect(await screen.findByRole("alert")).toHaveTextContent(/HTTP 503/i);

    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByText(/GBP · British Pound/i)).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
  });

  it("displays empty state when API returns empty rates object", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ amount: 1, base: "INR", date: "2026-12-11", rates: {} }),
    });

    renderRates();

    expect(await screen.findByText(/no exchange rates were returned/i)).toBeInTheDocument();
  });
});
