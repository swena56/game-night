import React, { useEffect, useState } from 'react';

/** Shown while the browser refuses WebGL after a GPU reset: the run carries on underneath; the view comes back by itself. */
export function ViewDownOverlay({ down, onRetry }: { down: { retryAt: number; gaveUp: boolean }; onRetry: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, []);
  const secs = Math.max(0, Math.ceil((down.retryAt - now) / 1000));
  return (
    <div className="spd-viewdown" role="alertdialog" aria-label="3D view paused">
      <div className="spd-viewdown-card">
        <strong>3D view paused</strong>
        <p>
          {down.gaveUp
            ? 'The browser still won\'t start 3D graphics. Reload the page to carry on: your run is saved.'
            : 'Your device\'s graphics chip reset and the browser paused 3D for a moment. Your run is safe.'}
        </p>
        {!down.gaveUp && <p className="spd-hint-line">{secs > 0 ? `Trying again in ${secs}s…` : 'Trying again…'}</p>}
        <div className="spd-viewdown-actions">
          {!down.gaveUp && (
            <button className="spd-btn" onClick={onRetry}>
              Try now
            </button>
          )}
          <button className="spd-btn spd-btn-accent" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      </div>
    </div>
  );
}
