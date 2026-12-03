import { Component } from 'react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(previousProps) {
    if (previousProps.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    const chunkFailed = /dynamically imported module|Loading chunk/i.test(this.state.error.message);
    return (
      <div className="container section narrow center-page">
        <p className="eyebrow">Engine stalled</p>
        <h1>{chunkFailed ? 'This page is not available offline' : 'Something broke'}</h1>
        <p className="lead">{chunkFailed ? 'Reconnect to load this page for the first time.' : this.state.error.message}</p>
        <div className="hero-actions">
          <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
            Reload
          </button>
          <Link to="/" className="button button-ghost">Home</Link>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
