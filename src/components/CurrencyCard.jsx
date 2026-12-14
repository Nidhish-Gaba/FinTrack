import { useCallback, useEffect, useState } from "react";

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "AUD"];

export function CurrencyCard({ amount = 1000 }) {
  const [rates, setRates] = useState({});
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  const loadRates = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://api.frankfurter.app/latest?from=INR&to=" + CURRENCIES.join(","));
      if (!res.ok) throw new Error("Failed to load exchange rates (HTTP " + res.status + ").");
      const data = await res.json();
      setRates(data.rates || {});
      setDate(data.date || "");
    } catch (err) {
      setError(err.message || "Could not load exchange rates.");
      setRates({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRates();
  }, [loadRates]);

  const entries = Object.entries(rates).filter(([code]) =>
    code.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div className="card">
      <div className="head" style={{ marginBottom: 12 }}>
        <div>
          <h2>Currency converter (from ₹{Math.round(amount).toLocaleString("en-IN")})</h2>
          <p className="note" style={{ margin: 0 }}>
            Live rates from Frankfurter API {date ? "· Updated " + date : ""}
          </p>
        </div>
        <button type="button" className="btn ghost small" onClick={loadRates} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <input
        aria-label="Filter currency"
        placeholder="Filter currency (e.g. USD, EUR)"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        style={{ marginBottom: 14, maxWidth: 280 }}
      />

      {loading && <p className="note" role="status">Loading live exchange rates...</p>}

      {!loading && error && (
        <div className="error-box" role="alert">
          <span className="neg">{error}</span>
          <button type="button" className="btn small" onClick={loadRates}>Retry</button>
        </div>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="empty">No matching currencies found.</p>
      )}

      {!loading && !error && entries.length > 0 && (
        <div className="grid c3">
          {entries.map(([code, rate]) => (
            <div className="card stat" key={code}>
              <small>{code}</small>
              <b>{(amount * rate).toFixed(2)}</b>
              <small>1 INR = {rate.toFixed(4)} {code}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
