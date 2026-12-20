import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error(
      "UI error caught by ErrorBoundary:",
      error,
      info.componentStack,
    );
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <section className="section" role="alert">
        <div className="container text-center" style={{ maxWidth: 560 }}>
          <h1 className="h3">Something went wrong</h1>
          <p className="text-muted">
            This page ran into an unexpected problem. Reloading usually fixes
            it. If it keeps happening, please let us know.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
            <a href="/" className="btn btn-outline-primary">
              Go to homepage
            </a>
          </div>
        </div>
      </section>
    );
  }
}
