import { memo, useMemo } from "react";
import { useApp } from "../context/AppContext";

export const HealthCard = memo(function HealthCard() {
  const { stats, budgets } = useApp();

  const { rate, savingsPoints, overCount, budgetPoints, paceOk, score, label } = useMemo(() => {
    const r = stats.income > 0 ? (stats.income - stats.expense) / stats.income : 0;
    const sp = Math.round(Math.min(Math.max(r / 0.2, 0), 1) * 40);
    const limits = Object.keys(budgets).filter((c) => Number(budgets[c]) > 0);
    const over = limits.filter((c) => (stats.byCategory[c] || 0) > Number(budgets[c]));
    const bp = limits.length === 0 ? 20 : Math.round(40 * (1 - over.length / limits.length));
    const ok = stats.income > 0 && stats.predicted <= stats.income;
    const sc = sp + bp + (ok ? 20 : 0);
    let lbl = "Needs attention";
    if (sc >= 75) lbl = "Great shape";
    else if (sc >= 50) lbl = "Doing okay";
    return { rate: r, savingsPoints: sp, overCount: over.length, budgetPoints: bp, paceOk: ok, score: sc, label: lbl };
  }, [stats, budgets]);

  return (
    <div className="card row2" style={{ alignItems: "center", flexWrap: "nowrap" }}>
      <div className="ring" style={{ "--p": score }}><span>{score}</span></div>
      <div>
        <h2 style={{ marginBottom: 4 }}>Health score: {label}</h2>
        <p className="note" style={{ margin: 0 }}>
          Savings rate {Math.round(rate * 100)}% (+{savingsPoints}/40) · Budgets over limit: {overCount} (+{budgetPoints}/40) · Month-end pace {paceOk ? "within income (+20)" : "above income (+0)"}
        </p>
        <p className="note" style={{ margin: "4px 0 0" }}>A simple learning score, not financial advice.</p>
      </div>
    </div>
  );
});
