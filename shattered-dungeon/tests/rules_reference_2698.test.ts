import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { searchRulesReference } from '../src/ui/accessibility';
import { RulesReference } from '../src/ui/RulesReference';

describe('in-run rules reference (#2698)', () => {
  it('finds action timing, status effects, and item actions without case sensitivity', () => {
    expect(searchRulesReference('TURN').map((entry) => entry.id)).toContain('timing');
    expect(searchRulesReference('poison').map((entry) => entry.id)).toContain('statuses');
    for (const query of ['equip', 'use', 'throw']) {
      expect(searchRulesReference(query).map((entry) => entry.id)).toContain('items');
    }
    expect(searchRulesReference('not a rule')).toEqual([]);
  });

  it('renders searchable help and a route back to the pause menu', () => {
    const markup = renderToStaticMarkup(React.createElement(RulesReference, { onClose: () => {} }));
    expect(markup).toContain('Search rules');
    expect(markup).toContain('Action Timing');
    expect(markup).toContain('Back to pause menu');
  });
});
