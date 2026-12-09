import React from 'react';
import { createRoot } from 'react-dom/client';
import { ShatteredApp } from './ui/App';

const rootEl = document.getElementById('root');
if (rootEl) {
  // dev: `?testmap=1` opens the test arena with the spawn panel (debug hosts only), in its own save slot
  const testMap = new URLSearchParams(location.search).get('testmap') === '1';
  createRoot(rootEl).render(
    <ShatteredApp seed={testMap ? 'TESTMAP' : 'DEMO-1'} difficulty="normal" testMap={testMap} roomSlotKey={testMap ? 'devtest' : undefined} />
  );
}
