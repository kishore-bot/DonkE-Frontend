import { Component, type ReactNode } from 'react';

/**
 * Last line of defence around the whole app. A render crash anywhere below here
 * would otherwise leave a blank white screen with no way out; instead we show a
 * readable message and a button that reloads the page.
 */
export class AppBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // Keep the detail in the console for diagnosis; never surface it to players.
    console.error('App crashed', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="app-boundary">
        <h1>Something went wrong</h1>
        <p>The game hit an unexpected error. Reloading usually fixes it.</p>
        <button type="button" className="clover-button" onClick={() => location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}
