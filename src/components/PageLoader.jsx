export function PageLoader({ message = "Loading..." }) {
  return (
    <div className="card status-box" role="status" aria-live="polite" style={{ margin: "24px auto", maxWidth: 420 }}>
      <span className="spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
