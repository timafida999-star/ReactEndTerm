const EmptyState = ({ title, message, children }) => (
  <div className="state-box">
    <h3>{title}</h3>
    {message && <p className="muted">{message}</p>}
    {children}
  </div>
);

export default EmptyState;
