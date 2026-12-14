import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { ProtectedRoute, PublicOnlyRoute } from "./components/RouteGuards";
import { PageLoader } from "./components/PageLoader";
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
const ExchangeRates = lazy(() => import("./pages/ExchangeRates"));
const Settings = lazy(() => import("./pages/Settings"));
const SettingsProfile = lazy(() => import("./pages/Settings").then((m) => ({ default: m.SettingsProfile })));
const SettingsAppearance = lazy(() => import("./pages/Settings").then((m) => ({ default: m.SettingsAppearance })));
const SettingsData = lazy(() => import("./pages/Settings").then((m) => ({ default: m.SettingsData })));
const NotFound = lazy(() => import("./pages/NotFound"));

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
  "/rates": "FinTrack – Currency Rates",
  "/settings": "FinTrack – Settings",
  "/settings/appearance": "FinTrack – Appearance Settings",
  "/settings/data": "FinTrack – Data & Reset",
};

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
      <Suspense fallback={<PageLoader message="Loading FinTrack..." />}>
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
              <Route path="/rates" element={<ExchangeRates />} />
              <Route path="/settings" element={<Settings />}>
                <Route index element={<SettingsProfile />} />
                <Route path="appearance" element={<SettingsAppearance />} />
                <Route path="data" element={<SettingsData />} />
              </Route>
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
