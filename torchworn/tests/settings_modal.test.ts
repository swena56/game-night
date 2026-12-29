import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFS, type UserPreferences } from '../src/save/storage';
import { DEFAULT_HUD_LAYOUT, type HudLayoutPrefs } from '../src/ui/hudLayout';
import { SettingsModal, type SettingsTab } from '../src/ui/SettingsModal';

const render = (initialTab: SettingsTab, prefs: Partial<UserPreferences> = {}, hud: Partial<HudLayoutPrefs> = {}) =>
  renderToStaticMarkup(React.createElement(SettingsModal, {
    prefs: { ...DEFAULT_PREFS, ...prefs }, onChange: () => {}, onClose: () => {},
    hudLayout: { ...DEFAULT_HUD_LAYOUT, ...hud }, onHudLayoutChange: () => {}, initialTab,
  }));

describe('settings window', () => {
  it('every setting has a place in one of the tabs', () => {
    const all = (['display', 'sound', 'gameplay', 'controls', 'access'] as const).map((t) => render(t)).join('');
    for (const label of [
      'Quality', 'Advanced graphics', 'Performance panel', 'Camera', 'Brightness', 'Region colours', 'Combat particles',
      'Interface size', 'Larger text', 'Compact action bar', 'Collapse the game log', 'Master', 'Effects', 'Music', 'Ambience',
      'Unsettling sounds', 'Animation speed', 'Enemy intent markers', 'First-time tips', 'Skip danger warnings',
      'Keep play notes on this device', 'On-screen D-pad', 'Reset keys to defaults', 'Reduce motion', 'Camera shake',
      'Pause on heavy hits', 'Combat flashes', 'Steady flame', 'Visions', 'Blurred screen edges', 'Colour vision', 'Shape cues',
      'Sound captions', 'Audio guide', 'Announce the game log',
    ]) expect(all, label).toContain(label);
  });

  it('the D-pad switch shows what the older layout setting decided', () => {
    const on = (html: string) => /On-screen D-pad.*?<input type="checkbox"[^>]*checked/.test(html);
    expect(on(render('controls'))).toBe(false);
    expect(on(render('controls', { showDpad: true }))).toBe(true);
    expect(on(render('controls', {}, { mobileInputMode: 'dpad' }))).toBe(true);
    expect(on(render('controls', { showDpad: true }, { mobileInputMode: 'tap' }))).toBe(false);
  });

  it('switched-off particles read as 0%', () => {
    expect(render('display', { combatParticles: false })).toMatch(/Combat particles.*?<output>0%<\/output>/);
  });
});
