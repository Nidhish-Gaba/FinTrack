import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CurrencyCard } from "./CurrencyCard";

describe("CurrencyCard REST API", () => {
  it("shows loading state, renders fetched rates, and supports empty filter state", async () => {
    const user = userEvent.setup();
    let resolveFetch;
    globalThis.fetch = vi.fn(
      () => new Promise((resolve) => { resolveFetch = resolve; })
    );

    render(<CurrencyCard amount={1000} />);
    expect(screen.getByRole("status")).toHaveTextContent(/loading live exchange rates/i);

    resolveFetch({
      ok: true,
      json: async () => ({ date: "2026-12-11", rates: { USD: 0.012, EUR: 0.011 } }),
    });

    expect(await screen.findByText("USD")).toBeInTheDocument();
    expect(screen.getByText("12.00")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/filter currency/i), "XYZ");
    expect(screen.getByText(/no matching currencies found/i)).toBeInTheDocument();
  });

  it("shows error state and retries when fetch fails", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ date: "2026-12-11", rates: { GBP: 0.009 } }),
      });

    render(<CurrencyCard amount={1000} />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/HTTP 500/i);

    await user.click(screen.getByRole("button", { name: /retry/i }));
    expect(await screen.findByText("GBP")).toBeInTheDocument();
  });
});
