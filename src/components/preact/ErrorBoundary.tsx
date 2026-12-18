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
    // Keep the tool usable: log only, render a recoverable fallback.
    console.error('We Love PDF island error:', error);
  }

  reset = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div class="rounded-2xl border border-[#E3D9C4] bg-[#FFFDF8] p-6 text-center" role="alert">
          <p class="font-display text-xl text-[#211A13]">The tool hit a snag</p>
          <p class="mx-auto mt-2 max-w-md text-sm text-[#5C5347]">
            {this.state.message} Try reloading the page — your file was only ever in this tab, so
            nothing was sent anywhere.
          </p>
          <button
            type="button"
            onClick={this.reset}
            class="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#9A3412] px-6 text-sm font-semibold text-white transition hover:bg-[#7C2D12]"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
