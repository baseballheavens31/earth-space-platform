import { Component, type ReactNode } from 'react';

/**
 * Catches a page that fails to render (most often its code could not be downloaded, for example on a dropped
 * connection) so the header, menu and footer stay usable and the visitor gets a way to retry, instead of a
 * blank screen. `resetKey` (the address) clears the error when the visitor goes to another page.
 */
export class PageErrorBoundary extends Component<{ resetKey: string; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mt-10 max-w-2xl border-l-4 border-trace bg-surface px-5 py-5">
        <h1 className="font-display text-3xl">This page could not load</h1>
        <p className="mt-3">
          Its code did not download, usually because the connection dropped or the site was just updated. Reloading normally fixes it.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg border border-border bg-surface-2 px-4 py-2 font-medium hover:border-accent"
        >
          Reload the page
        </button>
      </div>
    );
  }
}
