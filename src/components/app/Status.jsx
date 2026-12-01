export default function Status({ loading, error, onRetry, children }) {
  if (loading) return <p className="muted" role="status">Loading…</p>;
  if (error) {
    return (
      <div className="stack">
        <p className="err" role="alert">{error.message}</p>
        <button className="bt sm secondary" style={{ width: 130 }} onClick={onRetry}>Try again</button>
      </div>
    );
  }
  return children;
}
