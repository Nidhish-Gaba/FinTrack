import { useCallback, useMemo, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { money, nextDue, dateKey, CATEGORIES } from "../utils/helpers";
import { validateBill } from "../utils/validators";

const BLANK_BILL = { name: "", amount: "", day: "1", category: "Bills" };

export function Bills() {
  const { bills, setBills, setTxs, notify } = useApp();
  const [form, setForm] = useState(BLANK_BILL);
  const [errors, setErrors] = useState({});

  const nameRef = useRef(null);
  const amountRef = useRef(null);
  const dayRef = useRef(null);

  const change = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  }, []);

  const monthly = useMemo(
    () => bills.filter((b) => b.active).reduce((total, b) => total + b.amount, 0),
    [bills]
  );

  const addBill = useCallback(
    (e) => {
      e.preventDefault();
      const found = validateBill(form, bills);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        if (found.name) nameRef.current?.focus();
        else if (found.amount) amountRef.current?.focus();
        else if (found.day) dayRef.current?.focus();
        return;
      }
      setBills((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: form.name.trim(),
          amount: Number(form.amount),
          day: Number(form.day),
          category: form.category,
          active: true,
        },
      ]);
      setForm(BLANK_BILL);
      notify("Bill added");
    },
    [form, bills, setBills, notify]
  );

  const markPaid = useCallback(
    (b) => {
      setTxs((list) => [
        ...list,
        { id: Date.now(), title: b.name, amount: b.amount, type: "expense", category: b.category, date: dateKey(new Date()) },
      ]);
      notify(b.name + " added to your expenses");
    },
    [setTxs, notify]
  );

  const toggle = useCallback(
    (b) => {
      setBills((prev) => prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)));
    },
    [setBills]
  );

  const remove = useCallback(
    (b) => {
      if (window.confirm('Delete "' + b.name + '"?')) {
        setBills((prev) => prev.filter((x) => x.id !== b.id));
      }
    },
    [setBills]
  );

  return (
    <div className="page two">
      <form className="card f" onSubmit={addBill} noValidate>
        <h2>Add a bill</h2>
        <label>
          Name
          <input
            ref={nameRef}
            name="name"
            value={form.name}
            onChange={change}
            placeholder="e.g. Spotify"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="err" role="alert">{errors.name}</span>}
        </label>
        <label>
          Amount (₹)
          <input
            ref={amountRef}
            name="amount"
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={change}
            aria-invalid={Boolean(errors.amount)}
          />
          {errors.amount && <span className="err" role="alert">{errors.amount}</span>}
        </label>
        <label>
          Due day of month (1 to 28)
          <input
            ref={dayRef}
            name="day"
            type="number"
            min="1"
            max="28"
            step="1"
            value={form.day}
            onChange={change}
            aria-invalid={Boolean(errors.day)}
          />
          {errors.day && <span className="err" role="alert">{errors.day}</span>}
        </label>
        <label>
          Category
          <select name="category" value={form.category} onChange={change} aria-invalid={Boolean(errors.category)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {errors.category && <span className="err" role="alert">{errors.category}</span>}
        </label>
        <button className="btn" type="submit">Add bill</button>
      </form>
      <div className="card">
        <h2>Your monthly bills</h2>
        <p className="note">Active bills cost {money(monthly)} a month, about {money(monthly * 12)} a year (an estimate). Paused bills are not counted.</p>
        {bills.length === 0 && <p className="empty">No bills yet. Add rent, subscriptions or fees.</p>}
        {bills.map((b) => {
          const { due, days } = nextDue(b.day);
          return (
            <div className="tx" key={b.id}>
              <div>
                <b>{b.name}</b> {!b.active && <small>(paused)</small>}
                <br />
                <small>{money(b.amount)} · next on {dateKey(due)} ({days === 0 ? "today" : "in " + days + " days"})</small>
              </div>
              <div className="acts">
                <button type="button" className="btn small" onClick={() => markPaid(b)}>Mark paid</button>
                <button type="button" className="btn ghost small" onClick={() => toggle(b)}>{b.active ? "Pause" : "Resume"}</button>
                <button type="button" className="btn ghost small" onClick={() => remove(b)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Bills;
