import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { dateKey, CATEGORIES } from "../utils/helpers";
import { validateTransaction } from "../utils/validators";

export const emptyForm = () => ({ title: "", amount: "", type: "expense", category: "Food", date: dateKey(new Date()) });

export const validate = validateTransaction;

export function TransactionForm({ editing, onDone }) {
  const { setTxs, notify } = useApp();
  const [form, setForm] = useState(editing || emptyForm());
  const [errors, setErrors] = useState({});

  const titleRef = useRef(null);
  const amountRef = useRef(null);
  const dateRef = useRef(null);

  useEffect(() => {
    if (editing) {
      titleRef.current?.focus();
    }
  }, [editing]);

  const change = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  }, []);

  const submit = useCallback(
    (e) => {
      e.preventDefault();
      const found = validateTransaction(form);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        if (found.title) titleRef.current?.focus();
        else if (found.amount) amountRef.current?.focus();
        else if (found.date) dateRef.current?.focus();
        return;
      }
      const clean = { ...form, title: form.title.trim(), amount: Number(form.amount) };
      if (editing) {
        setTxs((list) => list.map((t) => (t.id === editing.id ? clean : t)));
        notify("Transaction updated");
      } else {
        setTxs((list) => [...list, { ...clean, id: Date.now() }]);
        notify("Transaction added");
      }
      setForm(emptyForm());
      onDone();
    },
    [form, editing, setTxs, notify, onDone]
  );

  return (
    <form className="card f" onSubmit={submit} noValidate>
      <h2>{editing ? "Edit transaction" : "Add transaction"}</h2>
      <label>
        Title
        <input
          ref={titleRef}
          name="title"
          value={form.title}
          onChange={change}
          placeholder="e.g. Lunch"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <span className="err" role="alert">{errors.title}</span>}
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
        Type
        <select name="type" value={form.type} onChange={change} aria-invalid={Boolean(errors.type)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        {errors.type && <span className="err" role="alert">{errors.type}</span>}
      </label>
      <label>
        Category
        <select name="category" value={form.category} onChange={change} aria-invalid={Boolean(errors.category)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        {errors.category && <span className="err" role="alert">{errors.category}</span>}
      </label>
      <label>
        Date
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
      <button className="btn" type="submit">{editing ? "Save changes" : "Add transaction"}</button>
      {editing && <button className="btn ghost" type="button" onClick={onDone}>Cancel</button>}
    </form>
  );
}
