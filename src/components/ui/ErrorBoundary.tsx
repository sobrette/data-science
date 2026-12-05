import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-lg p-10 text-center">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-500">{this.state.error.message}</p>
          <button className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm text-white" onClick={() => location.assign('/')}>
            Back to dashboard
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
