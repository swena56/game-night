import { useRef, useState } from 'react';
import { BUILD_ID } from '../buildInfo';
import { exportProgress, importProgress, MAX_FILE, parseProgress, type TransferFile } from '../save/transfer';

export interface ProgressPort {
  slotKey: string;
  beforeExport: () => Promise<void>;
  beforeImport: () => void;
  onImported: () => void;
  onRefused: () => void;
}

/** Settings: save everything to a file, or bring it back from one. */
export function ProgressFile({ port }: { port: ProgressPort }) {
  const pick = useRef<HTMLInputElement>(null);
  const [said, setSaid] = useState('');
  const [ask, setAsk] = useState<{ file: TransferFile; what: string } | null>(null);
  const save = async () => {
    try {
      await port.beforeExport();
      const url = URL.createObjectURL(new Blob([await exportProgress(port.slotKey, BUILD_ID)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `torchworn-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setSaid('Saved to a file. Keep it somewhere other than this device.');
    } catch {
      setSaid('The file could not be made.');
    }
  };
  const read = async (f: File | undefined) => {
    if (!f) return;
    setAsk(null);
    if (f.size > MAX_FILE) {
      setSaid('This is not a Torchworn progress file.');
      return;
    }
    const got = parseProgress(await f.text());
    if (got.ok) {
      setSaid('');
      setAsk(got);
    } else setSaid(got.why);
  };
  const bring = async () => {
    if (!ask) return;
    port.beforeImport();
    if (await importProgress(port.slotKey, ask.file)) port.onImported();
    else {
      port.onRefused();
      setAsk(null);
      setSaid('There is not enough room on this device. Nothing was changed.');
    }
  };
  return (
    <>
      <p className="spd-hint-line">Your run, journal, unlocks and settings live only in this browser. A file moves them to another device. Scores stay behind.</p>
      <div className="spd-set-options">
        <button type="button" className="spd-btn" data-testid="progress-save" onClick={() => void save()}>Save to a file</button>
        <button type="button" className="spd-btn" data-testid="progress-load" onClick={() => pick.current?.click()}>Bring back from a file</button>
        <input ref={pick} type="file" accept="application/json,.json" hidden data-testid="progress-input" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      {ask && (
        <div className="tw-progress-ask" role="group" aria-label="Replace your progress?" data-testid="progress-ask">
          <strong>{ask.what}</strong>
          <span>It replaces the journal, unlocks and settings here{ask.file.run ? ', and the run under way' : ''}. Save what you have to a file first if you may want it.</span>
          <div className="spd-set-options">
            <button type="button" className="spd-btn" onClick={() => setAsk(null)}>Keep what is here</button>
            <button type="button" className="spd-btn spd-btn-ghost-danger" data-testid="progress-replace" onClick={() => void bring()}>Replace it</button>
          </div>
        </div>
      )}
      <p className="spd-hint-line" role="status">{said}</p>
    </>
  );
}
