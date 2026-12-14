import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORIES, download, money, sum } from "../utils/helpers";
import { TransactionForm } from "../components/TransactionForm";

const TransactionRow = memo(function TransactionRow({ t, onEdit, onDelete }) {
  return (
    <div className="tx">
      <div>
        <b>{t.title}</b>
        <br />
        <small>{t.category} · {t.date}</small>
      </div>
      <div className="acts">
        <b className={t.type === "income" ? "pos" : "neg"}>
          {t.type === "income" ? "+" : "−"}{money(t.amount)}
        </b>
        <button type="button" className="btn ghost small" onClick={() => onEdit(t)}>Edit</button>
        <button type="button" className="btn ghost small" onClick={() => onDelete(t)}>Delete</button>
      </div>
    </div>
  );
});

export function Transactions() {
  const { txs, setTxs, notify } = useApp();
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const searchRef = useRef(null);

  const shown = useMemo(
    () =>
      txs
        .filter((t) => (t.title + " " + t.category).toLowerCase().includes(search.toLowerCase()))
        .filter((t) => type === "all" || t.type === type)
        .filter((t) => category === "all" || t.category === category)
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
    [txs, search, type, category]
  );

  const shownIncome = useMemo(() => sum(shown, "income"), [shown]);
  const shownExpense = useMemo(() => sum(shown, "expense"), [shown]);

  const handleDone = useCallback(() => setEditing(null), []);
  const handleEdit = useCallback((t) => setEditing(t), []);

  const handleDelete = useCallback(
    (t) => {
      if (window.confirm('Delete "' + t.title + '"?')) {
        setTxs((list) => list.filter((x) => x.id !== t.id));
        notify("Transaction deleted");
      }
    },
    [setTxs, notify]
  );

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setType("all");
    setCategory("all");
    searchRef.current?.focus();
  }, []);

  const exportCsv = useCallback(() => {
    const rows = ["Date,Title,Type,Category,Amount"].concat(
      shown.map((t) => [t.date, '"' + t.title.replace(/"/g, '""') + '"', t.type, t.category, t.amount].join(","))
    );
    download("fintrack-transactions.csv", rows.join("\n"), "text/csv");
    notify("CSV downloaded");
  }, [shown, notify]);

  const hasFilters = Boolean(search || type !== "all" || category !== "all");

  return (
    <div className="page two">
      <TransactionForm key={editing ? editing.id : "new"} editing={editing} onDone={handleDone} />
      <div className="card">
        <h2>All transactions ({shown.length})</h2>
        <div className="filters">
          <input
            ref={searchRef}
            aria-label="Search"
            placeholder="Search by title or category"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="expense">Expenses</option>
            <option value="income">Income</option>
          </select>
          <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <p className="note">
          Shown: income <span className="pos">{money(shownIncome)}</span> · spent <span className="neg">{money(shownExpense)}</span>
          {hasFilters && (
            <>
              {" · "}
              <button type="button" className="tab" onClick={handleClearFilters}>Clear filters</button>
            </>
          )}
        </p>
        {shown.length === 0 && <p className="empty">No transactions match. Try clearing the filters.</p>}
        {shown.map((t) => (
          <TransactionRow key={t.id} t={t} onEdit={handleEdit} onDelete={handleDelete} />
        ))}
        <p><button type="button" className="btn ghost small" onClick={exportCsv} disabled={shown.length === 0}>Export CSV</button></p>
      </div>
    </div>
  );
}

export default Transactions;
