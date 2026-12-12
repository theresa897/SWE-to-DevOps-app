import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally avoid exposing internal stack details to the DOM.
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-pink-700/30 bg-white dark:bg-zinc-900 p-6 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-pink-700/10 text-pink-700 dark:text-pink-400">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-zinc-950 dark:text-white">
              Control Plane Encountered an Error
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
              A temporary UI state error occurred. Your saved roadmap XP and badges remain safe in
              local browser storage.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-zinc-950 dark:bg-pink-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 transition cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Recover View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
