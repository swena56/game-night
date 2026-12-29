import React from 'react';
import { UiIcon, type UiIconName } from './UiIcon';

/**
 * Phase 7 §3 (one icon set): emoji that have a drawn counterpart in UiIcon. Text built as strings (match bar lines,
 * party pings, badge names) goes through <IconText> so it shows the same hand-drawn glyphs as the action bar instead
 * of whatever emoji font the device has. Emoji with no drawn counterpart are left as they are.
 */
export const EMOJI_ICON: Record<string, UiIconName> = {
  '⚔': 'sword',
  '🗡': 'sword',
  '🛡': 'shield',
  '❤': 'heart',
  '💪': 'strength',
  '🎯': 'target',
  '✨': 'spark',
  '⭐': 'spark',
  '⚡': 'bolt',
  '⚠': 'warning',
  '👁': 'eye',
  '🧪': 'potion',
  '🎒': 'bag',
  '🚪': 'door',
  '🪜': 'stairsDown',
  '✅': 'check',
  '✓': 'check',
  '✕': 'close',
  '👑': 'crown',
  '🏆': 'crown',
  '💀': 'skull',
  '☠': 'skull',
  '🗨': 'chat',
  '📯': 'gather',
  '🛒': 'gold',
  '💎': 'gold',
  '📜': 'journal',
  '🧭': 'explore',
  '⏳': 'wait',
  '🔧': 'settings',
  '🧹': 'trash',
};

const KEYS = Object.keys(EMOJI_ICON).sort((a, b) => b.length - a.length);
const SPLIT = new RegExp(`(${KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\uFE0F?`, 'u');

/** Splits text into strings and drawn icons; returns the text untouched when nothing maps. */
export function iconize(text: string, size = 14): React.ReactNode {
  if (!SPLIT.test(text)) return text;
  const parts = text.split(SPLIT);
  // split with one capture group: even indexes are text, odd are the matched emoji (variation selector dropped)
  return parts.map((p, i) =>
    i % 2 === 1 ? <UiIcon key={i} name={EMOJI_ICON[p]} size={size} className="spd-inline-icon" /> : p.replace(/^\uFE0F/, '')
  );
}

export const IconText: React.FC<{ text: string; size?: number }> = ({ text, size = 14 }) => <>{iconize(text, size)}</>;
