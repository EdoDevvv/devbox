import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

/** Keeps a crash in one tool from taking down the whole application. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Tool crashed:', error, info.componentStack);
  }

  override render() {
    if (this.state.error) {
      return (
        <div role="alert" className="rounded-lg border border-line bg-panel p-4 text-sm">
          <p className="font-medium text-danger">This tool stopped working.</p>
          <p className="mt-1 text-muted">
            Reload the page to try again. If the problem continues, please report it with the steps
            to reproduce it.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
