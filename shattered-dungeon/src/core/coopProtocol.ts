/**
 * What a page and the co-op server say to each other. Raise it when a command or a state packet changes so that an older page
 * would misread it: a page left open across an update is then told to reload, where before it drew nonsense or stalled a party.
 * A page that names no protocol is from before there was one, and is let in while this is 1.
 */
export const COOP_PROTOCOL = 1;
export const OUTDATED = 'torchworn-outdated';

export function protocolFits(theirs: unknown): boolean {
  return theirs === undefined ? COOP_PROTOCOL === 1 : theirs === COOP_PROTOCOL;
}
