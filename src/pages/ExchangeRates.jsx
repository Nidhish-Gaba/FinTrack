import { useCallback, useMemo, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { useExchangeRates } from "../hooks/useExchangeRates";

const BASE_CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "AUD", "CAD", "SGD"];

const CURRENCY_NAMES = {
  AUD: "Australian Dollar",
  BRL: "Brazilian Real",
  CAD: "Canadian Dollar",
  CHF: "Swiss Franc",
  CNY: "Chinese Yuan",
  CZK: "Czech Koruna",
  DKK: "Danish Krone",
  EUR: "Euro",
  GBP: "British Pound",
  HKD: "Hong Kong Dollar",
  HUF: "Hungarian Forint",
  IDR: "Indonesian Rupiah",
  ILS: "Israeli Shekel",
  INR: "Indian Rupee",
  ISK: "Icelandic Króna",
  JPY: "Japanese Yen",
  KRW: "South Korean Won",
  MXN: "Mexican Peso",
  MYR: "Malaysian Ringgit",
  NOK: "Norwegian Krone",
  NZD: "New Zealand Dollar",
  PHP: "Philippine Peso",
  PLN: "Polish Złoty",
  RON: "Romanian Leu",
  SEK: "Swedish Krona",
  SGD: "Singapore Dollar",
  THB: "Thai Baht",
  TRY: "Turkish Lira",
  USD: "US Dollar",
  ZAR: "South African Rand",
};

export function ExchangeRates() {
  const { stats } = useApp();
  const [base, setBase] = useState("INR");
  const [amount, setAmount] = useState("1000");
  const [search, setSearch] = useState("");
  const searchRef = useRef(null);

  const { rates, date, loading, error, refetch } = useExchangeRates(base);

  const numericAmount = useMemo(() => {
    const n = Number(amount);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }, [amount]);

  const allEntries = useMemo(
    () =>
      Object.entries(rates)
        .map(([code, rate]) => ({
          code,
          name: CURRENCY_NAMES[code] || code,
          rate,
          converted: numericAmount * rate,
        }))
        .sort((a, b) => a.code.localeCompare(b.code)),
    [rates, numericAmount]
  );

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allEntries;
    return allEntries.filter(
      (item) => item.code.toLowerCase().includes(q) || item.name.toLowerCase().includes(q)
    );
  }, [allEntries, search]);

  const useBalance = useCallback(() => {
    setAmount(String(Math.max(0, Math.round(stats.balance))));
  }, [stats.balance]);

  const clearSearch = useCallback(() => {
    setSearch("");
    searchRef.current?.focus();
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div className="head" style={{ marginBottom: 12 }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>Live currency converter</h2>
            <p className="note" style={{ margin: 0 }}>
              Compare your balance or planned travel budget using live European Central Bank rates.
            </p>
          </div>
          <button type="button" className="btn ghost small" onClick={refetch} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh rates"}
          </button>
        </div>

        <div className="filters" style={{ marginBottom: 8 }}>
          <label className="note">
            Amount
            <input
              aria-label="Amount to convert"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <label className="note">
            Base currency
            <select aria-label="Base currency" value={base} onChange={(e) => setBase(e.target.value)}>
              {BASE_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code} — {CURRENCY_NAMES[code] || code}
                </option>
              ))}
            </select>
          </label>
          <label className="note">
            Filter currency
            <input
              ref={searchRef}
              aria-label="Filter currencies"
              placeholder="e.g. USD or Euro"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        <div className="row2" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <button type="button" className="btn ghost small" onClick={useBalance}>
            Use my balance ({Math.max(0, Math.round(stats.balance)).toLocaleString("en-IN")})
          </button>
          {date && !loading && !error && (
            <span className="note" style={{ margin: 0 }}>Updated: {date}</span>
          )}
        </div>
      </div>

      {loading && (
        <div className="card status-box" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <span>Loading live exchange rates for {base}...</span>
        </div>
      )}

      {!loading && error && (
        <div className="card error-box" role="alert">
          <div>
            <strong>Unable to load exchange rates</strong>
            <p className="note" style={{ margin: "4px 0 0" }}>{error}</p>
          </div>
          <button type="button" className="btn small" onClick={refetch}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && allEntries.length === 0 && (
        <div className="card empty">
          <p style={{ marginBottom: 12 }}>No exchange rates were returned for {base}.</p>
          <button type="button" className="btn ghost small" onClick={refetch}>
            Reload rates
          </button>
        </div>
      )}

      {!loading && !error && allEntries.length > 0 && filteredEntries.length === 0 && (
        <div className="card empty">
          <p style={{ marginBottom: 12 }}>No currencies match &ldquo;{search}&rdquo;.</p>
          <button type="button" className="btn ghost small" onClick={clearSearch}>
            Clear search
          </button>
        </div>
      )}

      {!loading && !error && filteredEntries.length > 0 && (
        <div className="grid c3">
          {filteredEntries.map((item) => (
            <div className="card stat" key={item.code}>
              <small>{item.code} · {item.name}</small>
              <b>{item.converted.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</b>
              <p className="note" style={{ margin: "6px 0 0" }}>
                1 {base} = {item.rate.toFixed(4)} {item.code}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ExchangeRates;
