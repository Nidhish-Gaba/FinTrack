import { Suspense } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { greeting } from "../utils/helpers";
import { PageLoader } from "./PageLoader";

export const NAV = [
  ["/dashboard", "🏠 Dashboard"],
  ["/transactions", "💳 Transactions"],
  ["/budgets", "🎯 Budgets"],
  ["/bills", "🔁 Bills"],
  ["/goals", "🐷 Goals"],
  ["/calendar", "📅 Calendar"],
  ["/reports", "📊 Reports"],
  ["/rates", "💱 Rates"],
  ["/settings", "⚙️ Settings"],
];

export function Shell() {
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const navMatch = NAV.find(([path]) => location.pathname === path || location.pathname.startsWith(path + "/"));
  const isKnownRoute = Boolean(navMatch);

  let title = "Page Not Found (404)";
  if (isKnownRoute) {
    title = navMatch[0] === "/dashboard" ? greeting() + ", " + user.name.split(" ")[0] : navMatch[1];
  }

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/dashboard" className="logo">
          Fin<span>Track</span>
        </Link>
        <nav className="snav" aria-label="App">
          {NAV.map(([path, text]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/dashboard"}
              className={({ isActive }) => "nv" + (isActive ? " on" : "")}
            >
              {text}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <button
            type="button"
            className="user-badge-btn"
            onClick={() => navigate("/settings")}
            title="Go to Settings"
          >
            <span className="avatar" aria-hidden="true">{user.name[0].toUpperCase()}</span>
            <span className="who">{user.name}</span>
          </button>
          <button type="button" className="btn ghost small" onClick={handleLogout}>Log out</button>
        </div>
      </header>
      <main className="main">
        <div className="head">
          <h1>{title}</h1>
          {isKnownRoute && (
            <button type="button" className="btn small" onClick={() => navigate("/transactions")}>
              + Add transaction
            </button>
          )}
        </div>
        <Suspense fallback={<PageLoader message="Loading view..." />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

export default Shell;
