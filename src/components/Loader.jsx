const Loader = ({ label = 'Loading', inline = false }) => (
  <div className={`loader ${inline ? 'loader-inline' : ''}`} role="status" aria-live="polite">
    <span className="loader-tach" aria-hidden="true" />
    <span>{label}…</span>
  </div>
);

export const PageLoader = () => (
  <div className="page-loader">
    <Loader label="Warming up" />
  </div>
);

export default Loader;
