import { useCallback, useEffect, useState } from "react";

function readStored(key, initial) {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) return JSON.parse(saved);
  } catch {
  }
  return typeof initial === "function" ? initial() : initial;
}

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => readStored(key, initial));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }, [key, value]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key) {
        setValue(e.newValue !== null ? JSON.parse(e.newValue) : (typeof initial === "function" ? initial() : initial));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const setStoredValue = useCallback((next) => {
    setValue(next);
  }, []);

  return [value, setStoredValue];
}
