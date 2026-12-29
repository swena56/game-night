/**
 * One tab at a time owns a saved run. Two would write over each other, and the later autosave wins whatever was played in
 * the other. Tabs talk over a BroadcastChannel, which also works on a plain http address in the house, where Web Locks don't.
 *
 * A tab asks who has the run; the owner answers. "Use it here" makes the owner save, let go and say so.
 */
type Msg = { t: 'who' | 'mine' | 'take' | 'free'; from: string };

export const ASK_MS = 250;
/** The owner may be a sleeping background tab: after this long, take the run anyway. */
export const TAKE_MS = 3000;

export interface TabClaim {
  /** True when no other tab has the run. */
  first: Promise<boolean>;
  /** Take the run from the tab that has it. Resolves once that tab has saved, or has not answered. */
  take: () => Promise<void>;
  release: () => void;
}

export function claimSlot(slotKey: string, onLost: () => Promise<void> | void, channelOf: (name: string) => BroadcastChannel | null = open): TabClaim {
  const ch = channelOf(`torchworn:${slotKey}`);
  if (!ch) return { first: Promise.resolve(true), take: async () => {}, release: () => {} };
  const me = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  let mine = false;
  let onMine: (() => void) | null = null;
  let onFree: (() => void) | null = null;
  const say = (t: Msg['t']) => ch.postMessage({ t, from: me } satisfies Msg);
  ch.onmessage = (e: MessageEvent) => {
    const m = e.data as Msg;
    if (!m || m.from === me) return;
    if (m.t === 'who' && mine) say('mine');
    else if (m.t === 'mine') onMine?.();
    else if (m.t === 'free') onFree?.();
    else if (m.t === 'take' && mine) {
      mine = false;
      void Promise.resolve(onLost()).catch(() => {}).then(() => say('free'));
    }
  };
  const first = new Promise<boolean>((resolve) => {
    const timer = setTimeout(() => {
      onMine = null;
      mine = true;
      resolve(true);
    }, ASK_MS);
    onMine = () => {
      clearTimeout(timer);
      onMine = null;
      resolve(false);
    };
  });
  say('who');
  return {
    first,
    take: () => new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer);
        onFree = null;
        mine = true;
        resolve();
      };
      const timer = setTimeout(done, TAKE_MS);
      onFree = done;
      say('take');
    }),
    release: () => {
      mine = false;
      ch.onmessage = null;
      ch.close();
    },
  };
}

function open(name: string): BroadcastChannel | null {
  try {
    return typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(name);
  } catch {
    return null;
  }
}
