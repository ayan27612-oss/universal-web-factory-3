import { Component } from 'preact';
import type { ComponentChildren } from 'preact';

interface Props {
  children: ComponentChildren;
}

interface State {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Something went wrong.',
    };
  }

  componentDidCatch(error: unknown): void {
    console.error('Estimator island error:', error);
  }

  reset = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-6 text-center" role="alert">
          <p class="font-display text-xl font-bold text-(--color-ink)">The estimator hit a snag</p>
          <p class="mx-auto mt-2 max-w-md text-sm text-(--color-ink-soft)">
            {this.state.message} Nothing was sent anywhere — try again, or simply email{' '}
            <span class="whitespace-nowrap font-semibold">ayan.careers.123@gmail.com</span> with your project idea.
          </p>
          <button
            type="button"
            onClick={this.reset}
            class="mt-4 inline-flex min-h-11 items-center rounded-full bg-(--color-accent) px-6 text-sm font-bold text-(--color-ondeep) transition hover:bg-(--color-ink)"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
