import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { ProtectedRoute, PublicOnlyRoute } from "./components/RouteGuards";
import { Shell } from "./components/Shell";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Transactions } from "./pages/Transactions";
import { Budgets } from "./pages/Budgets";
import { Bills } from "./pages/Bills";
import { Goals } from "./pages/Goals";
import { CalendarPage } from "./pages/CalendarPage";
import { Reports } from "./pages/Reports";
import { ExchangeRates } from "./pages/ExchangeRates";
import { Settings, SettingsAppearance, SettingsData, SettingsProfile } from "./pages/Settings";
import { NotFound } from "./pages/NotFound";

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
