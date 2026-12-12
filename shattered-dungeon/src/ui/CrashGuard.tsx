import React from 'react';
import { UiIcon } from './UiIcon';

/**
 * Self-healing shell (render crash): if anything under it throws while rendering, remount it after a moment
 * instead of leaving a blank box. The run is restored from its save slot on remount. Two automatic tries a
 * minute; after that it shows a button.
 */
interface Props {
  children: React.ReactNode;
}
interface State {
  error: unknown;
  generation: number;
  retryScheduled: boolean;
}

export class CrashGuard extends React.Component<Props, State> {
  state: State = { error: null, generation: 0, retryScheduled: false };
  private tries: number[] = [];
  private timer = 0;

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error, retryScheduled: false };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('[torchworn] UI crashed; recovering', error, info.componentStack);
    // #2772: a caught render error never reaches window 'error', so the shell's bug report went out with no errors.
    // Hand it to the shell's ring buffer (noteError in static/shell/feedback.js), with the component it broke in.
    try {
      const msg = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      const where = (info.componentStack ?? '').trim().split('\n')[0]?.trim().replace(/^at\s+/, '') || 'render';
      (window as unknown as { noteError?: (m: string, w: string) => void }).noteError?.(msg, `torchworn:${where}`.slice(0, 80));
    } catch {
      /* reporting must never break the recovery */
    }
    const now = Date.now();
    this.tries = this.tries.filter((t) => now - t < 60000);
    if (this.tries.length >= 2) return;
    this.tries.push(now);
    this.setState({ retryScheduled: true });
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.retry(), 900);
  }

  componentWillUnmount(): void {
    window.clearTimeout(this.timer);
  }

  private retry = (): void => {
    this.setState((s) => ({ error: null, generation: s.generation + 1, retryScheduled: false }));
  };

  render(): React.ReactNode {
    if (this.state.error) {
      const auto = this.state.retryScheduled;
      return (
        <div
          className="spd-crash"
          role="alert"
          style={{
            display: 'grid',
            placeItems: 'center',
            height: '100%',
            minHeight: 260,
            color: '#e8dcc4',
            background: '#14110d',
            textAlign: 'center',
            padding: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 28 }}><UiIcon name="settings" size={32} /></div>
            <div style={{ margin: '8px 0 12px' }}>
              {auto ? 'Something broke. Rebuilding the dungeon view…' : 'The game hit an error. Your run is saved.'}
            </div>
            {!auto && (
              <button type="button" onClick={this.retry} style={{ minHeight: 44, padding: '0 18px', fontSize: 16 }}>
                Try again
              </button>
            )}
          </div>
        </div>
      );
    }
    return <React.Fragment key={this.state.generation}>{this.props.children}</React.Fragment>;
  }
}
