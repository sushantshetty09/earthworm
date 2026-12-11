import { Component } from 'react';

/** Shows a friendly screen instead of a blank page if something crashes. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">Something went wrong</h1>
          <p className="mt-2 text-stone-600">Please reload the page. Your scans are safe.</p>
          <button type="button" onClick={() => window.location.reload()}
            className="mt-6 min-h-[48px] rounded-xl bg-forest-700 px-6 font-semibold text-white hover:bg-forest-800">
            Reload page
          </button>
        </div>
      </main>
    );
  }
}
