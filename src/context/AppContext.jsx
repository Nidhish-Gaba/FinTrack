import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { monthKey, sum, groupByCategory } from "../utils/helpers";
import { makeDemo, defaultBills } from "../data/demoData";

export const AppContext = createContext();

export function AppProvider({ children }) {
  const [txs, setTxs] = useLocalStorage("fintrack-txs", makeDemo);
  const [budgets, setBudgets] = useLocalStorage("fintrack-budgets", { Food: 4000, Transport: 1500, Shopping: 3000, Bills: 2500, Fun: 1000 });
  const [theme, setTheme] = useLocalStorage("fintrack-theme", "dark");
  const [toast, setToast] = useState("");
  const [user, setUser] = useLocalStorage("fintrack-user", null);
  const [bills, setBills] = useLocalStorage("fintrack-bills", defaultBills);
  const [accent, setAccent] = useLocalStorage("fintrack-accent", "gold");
  const toastTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
  }, [accent]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast("");
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, [setUser]);

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = txs.filter((t) => t.date.startsWith(monthKey(now)));
    const lastKey = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    const lastMonth = txs.filter((t) => t.date.startsWith(lastKey));
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    const expense = sum(thisMonth, "expense");
    const income = sum(thisMonth, "income");
    const avgDaily = expense / now.getDate();
    const months = [2, 1, 0].map((back) => {
      const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
      const list = txs.filter((t) => t.date.startsWith(monthKey(d)));
      return { label: d.toLocaleString("en-IN", { month: "short" }), income: sum(list, "income"), expense: sum(list, "expense") };
    });
    return {
      income,
      expense,
      saved: income - expense,
      balance: sum(txs, "income") - sum(txs, "expense"),
      byCategory: groupByCategory(thisMonth),
      avgDaily,
      predicted: avgDaily * daysInMonth,
      lastAvgDaily: sum(lastMonth, "expense") / daysLastMonth,
      hasLastMonth: lastMonth.length > 0,
      months,
      daysLeft: daysInMonth - now.getDate(),
    };
  }, [txs]);

  const value = useMemo(
    () => ({
      txs,
      setTxs,
      budgets,
      setBudgets,
      theme,
      setTheme,
      notify,
      stats,
      user,
      setUser,
      logout,
      bills,
      setBills,
      accent,
      setAccent,
    }),
    [txs, setTxs, budgets, setBudgets, theme, setTheme, notify, stats, user, setUser, logout, bills, setBills, accent, setAccent]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
