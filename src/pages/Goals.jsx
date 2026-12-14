import { useCallback, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { GoalCard } from "../components/GoalCard";
import { validateGoal } from "../utils/validators";

const BLANK_GOAL = { name: "", target: "", saved: "0", date: "" };

export function Goals() {
  const { notify } = useApp();
  const [goals, setGoals] = useLocalStorage("fintrack-goals", []);
  const [form, setForm] = useState(BLANK_GOAL);
  const [errors, setErrors] = useState({});

  const nameRef = useRef(null);
  const targetRef = useRef(null);
  const savedRef = useRef(null);
  const dateRef = useRef(null);

  const change = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  }, []);

  const addGoal = useCallback(
    (e) => {
      e.preventDefault();
      const found = validateGoal(form);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        if (found.name) nameRef.current?.focus();
        else if (found.target) targetRef.current?.focus();
        else if (found.saved) savedRef.current?.focus();
        else if (found.date) dateRef.current?.focus();
        return;
      }
      setGoals((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: form.name.trim(),
          target: Number(form.target),
          saved: Number(form.saved) || 0,
          date: form.date,
        },
      ]);
      setForm(BLANK_GOAL);
      notify("Goal added");
    },
    [form, setGoals, notify]
  );

  const addSavings = useCallback(
    (id, value) => {
      setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, saved: g.saved + value } : g)));
    },
    [setGoals]
  );

  const removeGoal = useCallback(
    (g) => {
      if (window.confirm('Delete goal "' + g.name + '"?')) {
        setGoals((prev) => prev.filter((x) => x.id !== g.id));
      }
    },
    [setGoals]
  );

  return (
    <div className="page two">
      <form className="card f" onSubmit={addGoal} noValidate>
        <h2>New savings goal</h2>
        <label>
          Goal name
          <input
            ref={nameRef}
            name="name"
            value={form.name}
            onChange={change}
            placeholder="e.g. New laptop"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="err" role="alert">{errors.name}</span>}
        </label>
        <label>
          Target amount (₹)
          <input
            ref={targetRef}
            name="target"
            type="number"
            min="0"
            step="0.01"
            value={form.target}
            onChange={change}
            aria-invalid={Boolean(errors.target)}
          />
          {errors.target && <span className="err" role="alert">{errors.target}</span>}
        </label>
        <label>
          Already saved (₹)
          <input
            ref={savedRef}
            name="saved"
            type="number"
            min="0"
            step="0.01"
            value={form.saved}
            onChange={change}
            aria-invalid={Boolean(errors.saved)}
          />
          {errors.saved && <span className="err" role="alert">{errors.saved}</span>}
        </label>
        <label>
          Target date (optional)
          <input
            ref={dateRef}
            name="date"
            type="date"
            value={form.date}
            onChange={change}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date && <span className="err" role="alert">{errors.date}</span>}
        </label>
        <button className="btn" type="submit">Add goal</button>
      </form>
      <div className="grid">
        {goals.length === 0 && <div className="card empty">No goals yet. Add your first one to start saving.</div>}
        {goals.map((g) => <GoalCard key={g.id} goal={g} onAdd={addSavings} onDelete={removeGoal} />)}
      </div>
    </div>
  );
}

export default Goals;
