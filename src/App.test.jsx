import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "./App";

function renderAt(initialPath) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>
  );
}

describe("App routing and route guards", () => {
  it("renders Landing page at '/' when unauthenticated", async () => {
    renderAt("/");
    expect(await screen.findByRole("heading", { name: /know where your money went/i })).toBeInTheDocument();
  });

  it("redirects unauthenticated users from protected routes to '/login'", async () => {
    renderAt("/dashboard");
    expect(await screen.findByRole("heading", { name: /log in/i })).toBeInTheDocument();
  });

  it("signs in via demo account, navigates nested routes, and logs out", async () => {
    const user = userEvent.setup();
    renderAt("/login");

    const demoBtn = await screen.findByRole("button", { name: /try the demo account/i });
    await user.click(demoBtn);

    expect(await screen.findByRole("heading", { name: /demo/i })).toBeInTheDocument();
    expect(await screen.findByText(/health score/i)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /settings/i }));
    expect(await screen.findByLabelText(/display name/i)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /appearance/i }));
    expect(await screen.findByRole("button", { name: /light \(ivory & gold\)/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /log out/i }));
    expect(await screen.findByRole("heading", { name: /know where your money went/i })).toBeInTheDocument();
  });

  it("renders 404 NotFound page for unknown authenticated routes", async () => {
    localStorage.setItem("fintrack-user", JSON.stringify({ name: "Aarav", email: "aarav@test.com" }));
    renderAt("/does-not-exist");

    expect(await screen.findByRole("heading", { name: /page not found \(404\)/i })).toBeInTheDocument();
    expect(await screen.findByText("/does-not-exist")).toBeInTheDocument();
  });
});
