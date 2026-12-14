import { Suspense, lazy, useEffect } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { Shell } from "./components/Shell";

const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Transactions = lazy(() => import("./pages/Transactions"));
const Budgets = lazy(() => import("./pages/Budgets"));
const Bills = lazy(() => import("./pages/Bills"));
const Goals = lazy(() => import("./pages/Goals"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const Reports = lazy(() => import("./pages/Reports"));
const Settings = lazy(() => import("./pages/Settings"));

const ROUTE_TITLES = {
  "/": "FinTrack – Smart Expense Tracker",
  "/landing": "FinTrack – Smart Expense Tracker",
  "/login": "FinTrack – Log In",
  "/dashboard": "FinTrack – Dashboard",
  "/transactions": "FinTrack – Transactions",
  "/budgets": "FinTrack – Budgets",
  "/bills": "FinTrack – Bills",
  "/goals": "FinTrack – Goals",
  "/calendar": "FinTrack – Calendar",
  "/reports": "FinTrack – Reports",
  "/settings": "FinTrack – Settings",
};

function ProtectedRoute() {
  const { user } = useApp();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

function PublicOnlyRoute() {
  const { user } = useApp();
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

function NotFound() {
  const { user } = useApp();
  const { pathname } = useLocation();
  return (
    <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
      <h2>Page Not Found</h2>
      <p className="note" style={{ margin: "12px 0 24px" }}>
        The page <code>{pathname}</code> does not exist.
      </p>
      <Link className="btn" to={user ? "/dashboard" : "/"}>
        {user ? "Back to Dashboard" : "Back to Home"}
      </Link>
    </div>
  );
}

function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = ROUTE_TITLES[pathname] || "FinTrack – Page Not Found";
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <RouteEffects />
      <Suspense fallback={<div className="card" role="status" style={{ margin: 24 }}>Loading...</div>}>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/" element={<Landing />} />
            <Route path="/landing" element={<Navigate to="/" replace />} />
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<Shell />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/budgets" element={<Budgets />} />
              <Route path="/bills" element={<Bills />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

export default App;
