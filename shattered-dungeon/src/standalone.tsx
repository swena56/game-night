import React from 'react';
import { createRoot } from 'react-dom/client';
import { ShatteredApp } from './ui/App';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<ShatteredApp seed="SPD-DEMO-1" difficulty="normal" />);
}
