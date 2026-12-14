import { useRef, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { download } from "../utils/helpers";
import { makeDemo } from "../data/demoData";

export function Settings() {
  return (
    <div className="page">
      <nav className="subnav" aria-label="Settings sections">
        <NavLink to="/settings" end className={({ isActive }) => "nv" + (isActive ? " on" : "")}>
          Profile
        </NavLink>
        <NavLink to="/settings/appearance" className={({ isActive }) => "nv" + (isActive ? " on" : "")}>
          Appearance
        </NavLink>
        <NavLink to="/settings/data" className={({ isActive }) => "nv" + (isActive ? " on" : "")}>
          Data &amp; Reset
        </NavLink>
      </nav>
      <Outlet />
    </div>
  );
}

export function SettingsProfile() {
  const { user, setUser, notify } = useApp();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState("");

  const saveName = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Display name must be at least 2 characters.");
      return;
    }
    setError("");
    setUser({ ...user, name: trimmed });
    notify("Name saved");
  };

  return (
    <form className="card f" onSubmit={saveName} noValidate style={{ maxWidth: 520 }}>
      <h2>Profile</h2>
      <label>
        Display name
        <input value={name} onChange={(e) => { setName(e.target.value); if (error) setError(""); }} />
        {error && <span className="err">{error}</span>}
      </label>
      <p className="note">Signed in as {user.email}</p>
      <button className="btn" type="submit">Save name</button>
    </form>
  );
}

export function SettingsAppearance() {
  const { theme, setTheme, accent, setAccent, notify } = useApp();

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h2>Appearance</h2>
      <p className="note" style={{ margin: "0 0 12px" }}>Choose your theme and accent palette.</p>
      <div className="row2" style={{ marginBottom: 16 }}>
        <button
          type="button"
          className={"btn small" + (theme === "dark" ? "" : " ghost")}
          aria-pressed={theme === "dark"}
          onClick={() => {
            setTheme("dark");
            notify("Dark theme enabled");
          }}
        >
          Dark (Black &amp; Gold)
        </button>
        <button
          type="button"
          className={"btn small" + (theme === "light" ? "" : " ghost")}
          aria-pressed={theme === "light"}
          onClick={() => {
            setTheme("light");
            notify("Light theme enabled");
          }}
        >
          Light (Ivory &amp; Gold)
        </button>
      </div>
      <p className="note" style={{ margin: "0 0 8px" }}>
        Accent colour ({accent.charAt(0).toUpperCase() + accent.slice(1)})
      </p>
      <div className="row2">
        {["gold", "amber", "champagne", "bronze", "emerald"].map((a) => (
          <button
            type="button"
            key={a}
            className="swatch"
            data-accent={a}
            aria-label={a + " accent"}
            aria-pressed={accent === a}
            onClick={() => {
              setAccent(a);
              notify(a.charAt(0).toUpperCase() + a.slice(1) + " accent applied");
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function SettingsData() {
  const { txs, setTxs, budgets, setBudgets, notify } = useApp();
  const fileInputRef = useRef(null);

  const backup = () => {
    download("fintrack-backup.json", JSON.stringify({ txs, budgets }, null, 2), "application/json");
    notify("Backup downloaded");
  };

  const restore = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const valid =
          Array.isArray(data.txs) &&
          data.txs.every((t) => t.id && t.date && t.amount > 0 && ["income", "expense"].includes(t.type));
        if (!valid) throw new Error("bad file");
        setTxs(data.txs);
        if (data.budgets) setBudgets(data.budgets);
        notify("Backup restored");
      } catch {
        notify("That file is not a valid FinTrack backup");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const useSample = () => {
    if (window.confirm("Replace all data with sample data?")) {
      setTxs(makeDemo());
      notify("Sample data restored");
    }
  };

  const clearAll = () => {
    if (window.confirm("Delete all transactions and budgets?")) {
      setTxs([]);
      setBudgets({});
      notify("All data cleared");
    }
  };

  return (
    <div className="grid c2" style={{ alignItems: "start" }}>
      <div className="card">
        <h2>Your data</h2>
        <p className="note">Everything is saved in this browser only and is not synced to the cloud.</p>
        <div className="row2">
          <button type="button" className="btn ghost small" onClick={backup}>Download backup (JSON)</button>
          <button type="button" className="btn ghost small" onClick={() => fileInputRef.current?.click()}>
            Restore backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={restore}
            style={{ display: "none" }}
            aria-label="Upload backup file"
          />
        </div>
      </div>
      <div className="card">
        <h2>Reset</h2>
        <div className="row2">
          <button type="button" className="btn ghost small" onClick={useSample}>Restore sample data</button>
          <button type="button" className="btn ghost small" onClick={clearAll}>Clear all data</button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
