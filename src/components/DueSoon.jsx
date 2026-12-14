import { memo, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { money, nextDue } from "../utils/helpers";

export const DueSoon = memo(function DueSoon() {
  const { bills } = useApp();
  const navigate = useNavigate();

  const soon = useMemo(
    () =>
      bills
        .filter((b) => b.active)
        .map((b) => ({ ...b, ...nextDue(b.day) }))
        .sort((a, b) => a.days - b.days)
        .slice(0, 3),
    [bills]
  );

  return (
    <div className="card">
      <h2>Bills due soon</h2>
      {soon.length === 0 && <p className="empty">No active bills.</p>}
      {soon.map((b) => (
        <div className="tx" key={b.id}>
          <div><b>{b.name}</b><br /><small>{b.days === 0 ? "Due today" : "In " + b.days + " days"}</small></div>
          <b>{money(b.amount)}</b>
        </div>
      ))}
      <p><button type="button" className="btn ghost small" onClick={() => navigate("/bills")}>Manage bills</button></p>
    </div>
  );
});
