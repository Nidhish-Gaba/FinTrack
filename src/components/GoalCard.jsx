import { memo, useCallback, useRef, useState } from "react";
import { money } from "../utils/helpers";
import { validateGoalContribution } from "../utils/validators";
import { ProgressBar } from "./ProgressBar";

export const GoalCard = memo(function GoalCard({ goal, onAdd, onDelete }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const percent = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const left = Math.max(0, goal.target - goal.saved);
  let estimate = "";
  if (goal.date && left > 0) {
    const months = Math.max(1, Math.ceil((new Date(goal.date) - new Date()) / (1000 * 60 * 60 * 24 * 30)));
    estimate = "Estimate: about " + money(left / months) + " a month to reach it by " + goal.date + ".";
  }

  const handleAdd = useCallback(() => {
    const err = validateGoalContribution(amount);
    if (err) {
      setError(err);
      inputRef.current?.focus();
      return;
    }
    setError("");
    onAdd(goal.id, Number(amount));
    setAmount("");
  }, [amount, goal.id, onAdd]);

  return (
    <div className="card">
      <h2>{goal.name}</h2>
      <p style={{ margin: "0 0 6px" }}>{money(goal.saved)} of {money(goal.target)} · {percent}%</p>
      <ProgressBar percent={percent} />
      <p className="note">{left === 0 ? "Goal reached. Well done!" : money(left) + " to go. " + estimate}</p>
      <div className="row2">
        <input
          ref={inputRef}
          aria-label="Amount to add"
          type="number"
          min="0"
          step="0.01"
          placeholder="₹ amount"
          value={amount}
          style={{ width: 120 }}
          aria-invalid={Boolean(error)}
          onChange={(e) => {
            setAmount(e.target.value);
            if (error) setError("");
          }}
        />
        <button type="button" className="btn small" onClick={handleAdd}>Add savings</button>
        <button type="button" className="btn ghost small" onClick={() => onDelete(goal)}>Delete</button>
      </div>
      {error && <span className="err" role="alert" style={{ display: "block", marginTop: 6 }}>{error}</span>}
    </div>
  );
});
