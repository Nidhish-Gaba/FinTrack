import { Link, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

export function NotFound() {
  const { user } = useApp();
  const location = useLocation();
  const backTarget = user ? "/dashboard" : "/";
  const backLabel = user ? "Back to Dashboard" : "Back to Home";

  return (
    <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
      <h2>Page Not Found</h2>
      <p className="note" style={{ margin: "12px 0 24px" }}>
        The page <code>{location.pathname}</code> does not exist or has been moved.
      </p>
      <Link className="btn" to={backTarget}>
        {backLabel}
      </Link>
    </div>
  );
}

export default NotFound;
