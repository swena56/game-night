import React from 'react';
import { BUILD_ID } from '../buildInfo';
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
  copied: boolean;
  /** Something threw outside drawing: in the rules, a tap, or the save. The game still stands, so it gets a bar. */
  fault: unknown;
  error: unknown;
  generation: number;
  retryScheduled: boolean;
}

/** Our bundle, its three.js chunk, or the source files under the dev server. */
const OURS = /shattered|\/src\/(?:ui|core|save|render|audio)\//;

/**
 * A piece of the game that loads on first use didn't come: most often the page was open while a new build replaced its files.
 * Trying again asks for the same missing file, so only a reload helps. (Chrome, Firefox and Safari each word it their own way.)
 */
export function missingPiece(e: unknown): boolean {
  return e instanceof Error && /dynamically imported module|importing a module script failed|does not provide an export named/i.test(e.message);
}
const UPDATED_TEXT = 'A part of the game could not be loaded, most likely because Torchworn was updated while this page was open.';

/** What is known to be safe, from the notes beside the saves (storage.ts). Says nothing it can't back up. */
export function lastSaved(): string {
  try {
    const marks = Object.keys(localStorage).filter((k) => k.startsWith('spd_mark_')).map((k) => JSON.parse(localStorage.getItem(k) ?? '{}') as { at?: number; floor?: number; turn?: number });
    const m = marks.filter((x) => Number.isFinite(x.at)).sort((a, b) => b.at! - a.at!)[0];
    return m ? `Your run is saved: floor ${m.floor}, turn ${m.turn}.` : 'No saved run was found on this device.';
  } catch {
    return 'Your last save could not be checked.';
  }
}

export class CrashGuard extends React.Component<Props, State> {
  state: State = { copied: false, fault: null, error: null, generation: 0, retryScheduled: false };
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
    if (missingPiece(error)) return;
    const now = Date.now();
    this.tries = this.tries.filter((t) => now - t < 60000);
    if (this.tries.length >= 2) return;
    this.tries.push(now);
    this.setState({ retryScheduled: true });
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.retry(), 900);
  }

  componentDidMount(): void {
    window.addEventListener('error', this.onFault);
    window.addEventListener('unhandledrejection', this.onFault);
  }

  private onFault = (ev: ErrorEvent | PromiseRejectionEvent): void => {
    const e: unknown = 'reason' in ev ? ev.reason : ev.error;
    // Other games and the shell share this page; only what our own code threw is ours to report
    if (!(e instanceof Error) || !OURS.test(e.stack ?? '')) return;
    this.setState((s) => (s.error || (s.fault && !missingPiece(e)) ? null : { fault: e, copied: false }));
  };

  componentWillUnmount(): void {
    window.removeEventListener('error', this.onFault);
    window.removeEventListener('unhandledrejection', this.onFault);
    window.clearTimeout(this.timer);
  }

  /** What broke and in which build. No seed, name or room: the player decides who sees it. */
  private copy = (): void => {
    const e = this.state.error ?? this.state.fault;
    const text = [`Torchworn ${BUILD_ID}`, e instanceof Error ? `${e.name}: ${e.message}` : String(e), ...(e instanceof Error ? (e.stack ?? '').split('\n').slice(1, 7).map((l) => l.trim().replace(/https?:\/\/[^/\s)]+/g, '')) : []), navigator.userAgent].join('\n');
    void navigator.clipboard?.writeText(text).then(() => this.setState({ copied: true }), () => {});
  };

  private reload = (): void => window.location.reload();

  private retry = (): void => {
    this.setState((s) => ({ error: null, generation: s.generation + 1, retryScheduled: false }));
  };

  render(): React.ReactNode {
    if (this.state.error) {
      const auto = this.state.retryScheduled;
      const missing = missingPiece(this.state.error);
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
              {missing ? UPDATED_TEXT : auto ? 'Something broke. Rebuilding the dungeon view…' : 'The game hit an error.'}
              {!auto && <div style={{ marginTop: 6, color: '#a8a29e' }}>{lastSaved()}</div>}
            </div>
            {!auto && (
              <button type="button" onClick={missing ? this.reload : this.retry} style={{ minHeight: 44, padding: '0 18px', fontSize: 16 }}>
                {missing ? 'Reload' : 'Try again'}
              </button>
            )}
            {!auto && (
              <button type="button" onClick={this.copy} style={{ minHeight: 44, padding: '0 18px', fontSize: 16, marginLeft: 8 }}>
                {this.state.copied ? 'Copied' : 'Copy report'}
              </button>
            )}
          </div>
        </div>
      );
    }
    return (
      <>
        <React.Fragment key={this.state.generation}>{this.props.children}</React.Fragment>
        {this.state.fault != null && (
          <div className="tw-fault" role="alert" data-testid="fault-bar">
            <span>{missingPiece(this.state.fault) ? UPDATED_TEXT : 'Something went wrong.'} {lastSaved()}</span>
            {missingPiece(this.state.fault) && <button type="button" className="spd-btn spd-btn-sm spd-btn-accent" onClick={this.reload}>Reload</button>}
            <button type="button" className="spd-btn spd-btn-sm" onClick={this.copy}>{this.state.copied ? 'Copied' : 'Copy report'}</button>
            <button type="button" className="spd-btn spd-btn-sm" onClick={() => this.setState({ fault: null })}>Carry on</button>
          </div>
        )}
      </>
    );
  }
}
