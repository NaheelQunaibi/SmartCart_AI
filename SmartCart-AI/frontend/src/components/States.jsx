// Reusable UI states for every API call: loading, error (with retry), empty.
export const Loader = ({ text = 'Loading…' }) => <p className="state" role="status">{text}</p>;

export const ErrorBox = ({ message, onRetry }) => (
  <div className="state error" role="alert">
    <p>{message}</p>
    {onRetry && <button className="btn secondary" onClick={onRetry}>Try again</button>}
  </div>
);

export const Empty = ({ text }) => <p className="state">{text}</p>;
