import { LORE_PAGES } from '../core/content';

/** Bots play as somebody who has read every lore page, so no region gives them the health for its three: every figure so far was taken that way. */
export const WELL_READ: string[] = LORE_PAGES.map((p) => p.id);
