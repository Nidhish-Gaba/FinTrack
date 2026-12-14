import { useCallback, useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { money, monthKey, short, sum } from "../utils/helpers";

export function CalendarPage() {
  const { txs } = useApp();
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState("");

  const { first, daysInMonth, monthStr, days } = useMemo(() => {
    const now = new Date();
    const f = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const dim = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate();
    return {
      first: f,
      daysInMonth: dim,
      monthStr: monthKey(f),
      days: Array.from({ length: dim }, (_, i) => i + 1),
    };
  }, [offset]);

  const dayKey = useCallback(
    (n) => monthStr + "-" + String(n).padStart(2, "0"),
    [monthStr]
  );

  const { spendByDay, incomeByDay } = useMemo(() => {
    const spend = {};
    const income = {};
    txs.forEach((t) => {
      if (t.type === "expense") {
        spend[t.date] = (spend[t.date] || 0) + t.amount;
      } else if (t.type === "income") {
        income[t.date] = (income[t.date] || 0) + t.amount;
      }
    });
    return { spendByDay: spend, incomeByDay: income };
  }, [txs]);

  const biggest = useMemo(
    () => Math.max(1, ...days.map((n) => spendByDay[dayKey(n)] || 0)),
    [days, spendByDay, dayKey]
  );

  const shade = useCallback(
    (amount) => {
      if (amount === 0) return "";
      const share = amount / biggest;
      if (share > 0.75) return " l4";
      if (share > 0.5) return " l3";
      if (share > 0.25) return " l2";
      return " l1";
    },
    [biggest]
  );

  const pickedTxs = useMemo(
    () => txs.filter((t) => t.date === picked),
    [txs, picked]
  );
  const pickedIncome = useMemo(() => sum(pickedTxs, "income"), [pickedTxs]);
  const pickedExpense = useMemo(() => sum(pickedTxs, "expense"), [pickedTxs]);

  return (
    <div className="page">
      <div className="card">
        <div className="head">
          <h2>{first.toLocaleString("en-IN", { month: "long", year: "numeric" })}</h2>
          <div className="row2">
            <button type="button" className="btn ghost small" onClick={() => setOffset((o) => o - 1)}>← Prev</button>
            <button type="button" className="btn ghost small" onClick={() => setOffset((o) => o + 1)} disabled={offset >= 0}>Next →</button>
          </div>
        </div>
        <div className="cal">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span className="dow" key={"d" + i}>{d}</span>)}
          {Array.from({ length: first.getDay() }, (_, i) => <span key={"b" + i} />)}
          {days.map((n) => {
            const key = dayKey(n);
            const debit = spendByDay[key] || 0;
            const credit = incomeByDay[key] || 0;
            return (
              <button
                type="button"
                key={n}
                className={"day" + shade(debit) + (picked === key ? " sel" : "")}
                aria-label={`${key}: Credit ${money(credit)}, Debit ${money(debit)}`}
                onClick={() => setPicked(key)}
              >
                <span className="day-num">{n}</span>
                {(credit > 0 || debit > 0) && (
                  <div className="day-amounts">
                    {credit > 0 && <span className="day-credit">+{short(credit)}</span>}
                    {debit > 0 && <span className="day-debit">−{short(debit)}</span>}
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <p className="note">Darker days indicate higher spending. Tap any date to view all debit and credit transactions.</p>
      </div>
      {picked && (
        <div className="card">
          <h2>{picked}</h2>
          <div className="cal-day-totals">
            <div className="cal-total-chip cal-total-credit">
              <span className="cal-total-label">↑ Total Credit</span>
              <span className="cal-total-value pos">+{money(pickedIncome)}</span>
            </div>
            <div className="cal-total-chip cal-total-debit">
              <span className="cal-total-label">↓ Total Debit</span>
              <span className="cal-total-value neg">−{money(pickedExpense)}</span>
            </div>
          </div>
          {pickedTxs.length === 0 && <p className="empty">Nothing recorded on this day.</p>}
          {pickedTxs.map((t) => (
            <div className="tx" key={t.id}>
              <div><b>{t.title}</b><br /><small>{t.category}</small></div>
              <b className={t.type === "income" ? "pos" : "neg"}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CalendarPage;
