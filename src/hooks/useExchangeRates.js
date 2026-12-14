import { useCallback, useEffect, useRef, useState } from "react";

const API_BASE = "https://api.frankfurter.app/latest";

export function useExchangeRates(base = "INR") {
  const [rates, setRates] = useState({});
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const controllerRef = useRef(null);

  const fetchRates = useCallback(async () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}?from=${encodeURIComponent(base)}`, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Could not load rates (HTTP ${response.status}).`);
      }
      const data = await response.json();
      if (!data || typeof data.rates !== "object") {
        throw new Error("Received unexpected response from exchange rate API.");
      }
      setRates(data.rates);
      setDate(data.date || "");
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message || "Network error while fetching exchange rates.");
      setRates({});
    } finally {
      if (controllerRef.current === controller) {
        setLoading(false);
      }
    }
  }, [base]);

  useEffect(() => {
    fetchRates();
    return () => {
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
    };
  }, [fetchRates]);

  return { rates, date, loading, error, refetch: fetchRates };
}
