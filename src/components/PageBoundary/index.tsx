import { Component, Suspense, type PropsWithChildren } from "react";
import { useLocation } from "react-router-dom";
import "./index.css";

class PageErrorBoundary extends Component<PropsWithChildren> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="page-status" role="alert">
          <p>
            This page couldn’t load. Check your connection or reload to get the
            latest version.
          </p>
          <button
            className="button button--primary"
            type="button"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function PageBoundary({ children }: PropsWithChildren) {
  const { pathname } = useLocation();

  return (
    <div id="page-content">
      <PageErrorBoundary key={pathname}>
        <Suspense
          fallback={
            <div className="page-status" role="status">
              Loading page…
            </div>
          }
        >
          {children}
        </Suspense>
      </PageErrorBoundary>
    </div>
  );
}
