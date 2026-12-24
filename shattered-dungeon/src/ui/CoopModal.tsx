import { runLengthLabel } from '../save/storage';
import { UiIcon } from './UiIcon';
import { hearthPools } from './hearthUi';
import React,{ useEffect,useState } from 'react';
import type { HeroClass,Item } from '../core/types';
import { HERO_CLASS_DEFS } from '../core/content';
import { ItemIcon } from './ItemIcon';
import type { CoopHero,LobbyState,LootMode,PublicRoomSummary } from '../core/coopTypes';
import type { CoopClient } from '../net/coopClient';
import { MODE_META,modeOf,normalizeComp,TEAM_COLORS,TEAM_NAMES } from '../core/competitive';
import type { CompSettings,GameMode } from '../core/coopTypes';

const COMP_LABELS: Record<keyof CompSettings, string> = {
  layout: 'Sides',
  teamCount: 'Teams',
  friendlyFire: 'Friendly fire',
  botSkill: 'Bot skill',
  matchTurns: 'Turn limit',
  floors: 'Floors',
  revive: 'When a hero falls',
  spectate: 'Spectators see',
  kit: 'Starting kit',
  raceWin: 'Winner',
};
const COMP_OPTIONS: Record<keyof CompSettings, [string, string][]> = {
  layout: [['teams', 'Teams'], ['ffa', 'Free-for-all']],
  teamCount: [['2', '2'], ['3', '3'], ['4', '4']],
  friendlyFire: [['false', 'Off'], ['true', 'On']],
  botSkill: [['novice', 'Novice'], ['skilled', 'Skilled'], ['veteran', 'Veteran']],
  matchTurns: [['0', 'None'], ['100', '100 turns'], ['150', '150 turns'], ['260', '260 turns'], ['400', '400 turns']],
  floors: [['3', '3'], ['4', '4'], ['5', '5']],
  revive: [['downed', 'Downed — revivable'], ['out', 'Out']],
  spectate: [['team', 'Own team only'], ['open', 'Everything']],
  kit: [['even', 'Even'], ['class', 'Class kit']],
  raceWin: [['first', 'First to clear'], ['turns', 'Fewest turns']],
};

/** Phase 6: game mode and the rules that apply to it (others are hidden), host only. */
const ModeSettings: React.FC<{ lobby: LobbyState; client: CoopClient }> = ({ lobby, client }) => {
  const mode = modeOf(lobby.settings);
  const comp = mode === 'coop' ? null : normalizeComp(mode, lobby.settings.comp);
  const set = (key: keyof CompSettings, raw: string) => {
    if (!comp) return;
    const v: unknown = key === 'friendlyFire' ? raw === 'true' : ['teamCount', 'matchTurns', 'floors'].includes(key) ? Number(raw) : raw;
    client.updateSettings({ comp: { ...comp, [key]: v } as CompSettings });
  };
  return (
    <div className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }} data-testid="mode-settings">
      <label className="spd-hint-line">
        Mode:
        <select
          className="spd-btn"
          style={{ marginLeft: 4 }}
          value={mode}
          data-testid="mode-select"
          onChange={(e) => client.updateSettings({ mode: e.target.value as GameMode, comp: undefined })}
        >
          {(Object.keys(MODE_META) as GameMode[]).map((m) => (
            <option key={m} value={m}>
              {MODE_META[m].icon} {MODE_META[m].name}
            </option>
          ))}
        </select>
      </label>
      <span className="spd-hint-line" style={{ flexBasis: '100%' }}>{MODE_META[mode].blurb}</span>
      {comp &&
        MODE_META[mode].shows
          .filter((k) => k !== 'teamCount' || comp.layout === 'teams')
          .map((k) => (
            <label key={k} className="spd-hint-line">
              {COMP_LABELS[k]}:
              <select className="spd-btn" style={{ marginLeft: 4 }} value={String(comp[k])} onChange={(e) => set(k, e.target.value)}>
                {COMP_OPTIONS[k].map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          ))}
    </div>
  );
};

interface CoopLobbyModalProps {
  client: CoopClient;
  serverUrl: string;
  onServerUrlChange: (url: string) => void;
  connected: boolean;
  lobby: LobbyState | null;
  defaultRoomCode?: string;
  onConnect: () => void;
  onClose: () => void;
}

export const CoopLobbyModal: React.FC<CoopLobbyModalProps> = ({
  client,
  serverUrl,
  onServerUrlChange,
  connected,
  lobby,
  defaultRoomCode,
  onConnect,
  onClose,
}) => {
  const [playerName, setPlayerName] = useState('Adventurer');
  const [joinCode, setJoinCode] = useState(defaultRoomCode || '');
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (connected) {
      client.listRooms().then(setPublicRooms).catch(() => {});
    }
  }, [connected, client]);

  const me = lobby?.players.find((p) => p.playerId === client.playerId);
  const isHost = Boolean(me?.isHost);

  const handleCreate = async (maxDepth: 5 | 25, isPublic: boolean) => {
    setError('');
    const res = await client.createRoom(
      playerName,
      { maxDepth, isPublic, maxPlayers: 4, turnTimerSec: 25, unlocks: hearthPools() },
      defaultRoomCode || undefined
    );
    if (!res.ok) setError(res.error || 'Failed to create room.');
  };

  const handleJoin = async (code: string, spectator = false) => {
    setError('');
    const res = await client.joinRoom(code.trim().toUpperCase(), playerName, spectator);
    if (!res.ok) setError(res.error || 'Could not join room.');
  };

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="gather" size={20} /> Online Co-op Multiplayer (1–4 Players)</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>

        <div className="spd-inspect-box" style={{ marginTop: 0, marginBottom: 10 }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 'var(--spd-fs-md)', color: connected ? 'var(--venom-hi)' : 'var(--blood-hi)', fontWeight: 700 }}>
              {connected ? '● Connected' : '○ Disconnected'}
            </span>
            <input
              value={serverUrl}
              onChange={(e) => onServerUrlChange(e.target.value)}
              className="spd-btn"
              style={{ flex: 1, minWidth: 160, textAlign: 'left' }}
              placeholder="http://localhost:8001"
            />
            <button className="spd-btn" onClick={onConnect}>Reconnect</button>
          </div>
        </div>

        {error && (
          <div style={{ color: 'var(--blood-hi)', fontSize: 'var(--spd-fs-md)', marginBottom: 8, fontWeight: 700 }}>{error}</div>
        )}

        {!lobby ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label style={{ fontSize: 'var(--spd-fs-md)' }}>Your Name:</label>
              <input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={18}
                className="spd-btn"
                style={{ flex: 1 }}
              />
            </div>

            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              <button className="spd-btn spd-btn-accent" disabled={!connected} onClick={() => handleCreate(5, true)}>
                Create Cisterns Co-op (5F)
              </button>
              <button className="spd-btn spd-btn-accent" disabled={!connected} onClick={() => handleCreate(25, true)}>
                Create Full Campaign (25F)
              </button>
              <button className="spd-btn" disabled={!connected} onClick={() => handleCreate(25, false)}>
                Private Room
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Invite Code (e.g. ABCD)"
                maxLength={8}
                className="spd-btn"
                style={{ width: 170 }}
              />
              <button className="spd-btn spd-btn-accent" disabled={!connected || !joinCode} onClick={() => handleJoin(joinCode, false)}>
                Join Party
              </button>
              <button className="spd-btn" disabled={!connected || !joinCode} onClick={() => handleJoin(joinCode, true)}>
                Spectate
              </button>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>Public Rooms</strong>
                <button className="spd-btn" onClick={() => client.listRooms().then(setPublicRooms)}>↻ Refresh</button>
              </div>
              {publicRooms.length === 0 ? (
                <div className="spd-hint-line">No public co-op rooms yet. Create one above!</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {publicRooms.map((r) => (
                    <div key={r.roomCode} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong>{r.roomName}</strong> <span className="spd-hint-line">[{r.roomCode}] · {r.playerCount}/{r.maxPlayers} · {runLengthLabel(r.maxDepth)} · {r.phase}</span>
                      </div>
                      <button className="spd-btn spd-btn-accent" onClick={() => handleJoin(r.roomCode, r.phase !== 'lobby')}>
                        {r.phase === 'lobby' ? 'Join' : 'Spectate'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <strong>Room {lobby.roomCode}</strong> · <span className="spd-hint-line">{lobby.settings.roomName} · Seed {lobby.settings.seed}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  className="spd-btn"
                  onClick={async () => {
                    try {
                      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
                      await navigator.clipboard.writeText(lobby.roomCode);
                      setError(`Room code ${lobby.roomCode} copied. Share it with your party.`);
                    } catch {
                      setError(`Share this room code: ${lobby.roomCode}`);
                    }
                  }}
                >
                  Copy Room Code
                </button>
                <span className="spd-hint-line">Phase: {lobby.phase}</span>
              </div>
            </div>

            {/* Hero Class Selection */}
            {lobby.phase === 'lobby' && me && !me.spectator && (
              <div>
                <div className="spd-hint-line" style={{ marginBottom: 4 }}>Choose Your Hero Class:</div>
                <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
                  {(Object.keys(HERO_CLASS_DEFS) as HeroClass[]).map((cid) => (
                    <button
                      key={cid}
                      className={`spd-btn ${me.heroClass === cid ? 'spd-btn-accent' : ''}`}
                      onClick={() => client.selectHero(cid)}
                    >
                      {HERO_CLASS_DEFS[cid].icon} {HERO_CLASS_DEFS[cid].name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isHost && lobby.phase === 'lobby' && <ModeSettings lobby={lobby} client={client} />}
            {!isHost && modeOf(lobby.settings) !== 'coop' && (
              <div className="spd-hint-line">
                {MODE_META[modeOf(lobby.settings)].icon} {MODE_META[modeOf(lobby.settings)].name} — {MODE_META[modeOf(lobby.settings)].blurb}
              </div>
            )}
            {modeOf(lobby.settings) === 'coop' && (
              <p className="spd-hint-line" style={{ margin: 0 }}>
                Gold and iron keys are shared. {lobby.settings.lootMode === 'round_robin'
                  ? 'Items go to the next living teammate with space; the order advances after a successful pickup.'
                  : 'The player who collects an item keeps it and can share it with a nearby teammate.'}
              </p>
            )}

            {/* Host Settings (the co-op expedition's own) */}
            {isHost && lobby.phase === 'lobby' && modeOf(lobby.settings) === 'coop' && (
              <div className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <label className="spd-hint-line">
                  Length:
                  <select
                    className="spd-btn"
                    style={{ marginLeft: 4 }}
                    value={lobby.settings.maxDepth}
                    onChange={(e) => client.updateSettings({ maxDepth: Number(e.target.value) })}
                  >
                    <option value={5}>5 (Sunken Cisterns)</option>
                    <option value={15}>15 (Medium · 3 regions)</option>
                    <option value={25}>{runLengthLabel(25)}</option>
                  </select>
                </label>
                <label className="spd-hint-line">
                  Loot:
                  <select
                    className="spd-btn"
                    style={{ marginLeft: 4 }}
                    value={lobby.settings.lootMode}
                    onChange={(e) => client.updateSettings({ lootMode: e.target.value as LootMode })}
                  >
                    <option value="free_for_all">Free for all</option>
                    <option value="round_robin">Round robin</option>
                    {lobby.settings.lootMode === 'shared_pool' && <option value="shared_pool">Free for all · shared resources</option>}
                  </select>
                </label>
                <label className="spd-hint-line">
                  Timer:
                  <select
                    className="spd-btn"
                    style={{ marginLeft: 4 }}
                    value={lobby.settings.turnTimerSec}
                    onChange={(e) => client.updateSettings({ turnTimerSec: Number(e.target.value) })}
                  >
                    <option value={0}>Off</option>
                    <option value={15}>15s</option>
                    <option value={25}>25s</option>
                    <option value={45}>45s</option>
                  </select>
                </label>
                <label className="spd-hint-line" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <input
                    type="checkbox"
                    checked={lobby.settings.hardcore}
                    onChange={(e) => client.updateSettings({ hardcore: e.target.checked })}
                  />
                  Hardcore Permadeath
                </label>
                <label className="spd-hint-line" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <input
                    type="checkbox"
                    checked={Boolean(lobby.settings.bossRush)}
                    onChange={(e) => client.updateSettings({ bossRush: e.target.checked, maxDepth: 25 })}
                  />
                  Boss Rush (5 bosses, draft between)
                </label>
              </div>
            )}

            {/* Player Roster */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {lobby.players.map((p) => (
                <div key={p.playerId} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <span className="spd-dot" style={{ background: p.color, display: 'inline-block', width: 9, height: 9, borderRadius: '50%', marginRight: 6 }} />
                    <b>{p.name}</b> {p.isHost ? <UiIcon name="crown" size={13} /> : null} {p.spectator ? '(Spectator)' : `· ${HERO_CLASS_DEFS[p.heroClass].icon} ${HERO_CLASS_DEFS[p.heroClass].name}`}
                    {!p.spectator && modeOf(lobby.settings) !== 'coop' && normalizeComp(modeOf(lobby.settings), lobby.settings.comp).layout === 'teams' && (
                      <select
                        className="spd-btn"
                        style={{ marginLeft: 6, padding: '1px 4px', fontSize: 'var(--spd-fs-sm)', borderColor: p.team !== undefined ? TEAM_COLORS[p.team] : undefined }}
                        value={p.team === undefined ? '' : String(p.team)}
                        disabled={lobby.phase !== 'lobby' || !(isHost || p.playerId === client.playerId)}
                        aria-label={`Team for ${p.name}`}
                        onChange={(e) => client.setTeam(e.target.value === '' ? null : Number(e.target.value), p.playerId)}
                      >
                        <option value="">Auto team</option>
                        {TEAM_NAMES.slice(0, normalizeComp(modeOf(lobby.settings), lobby.settings.comp).teamCount).map((n, i) => (
                          <option key={n} value={i}>
                            {n}
                          </option>
                        ))}
                      </select>
                    )}
                  </span>
                  <span style={{ fontSize: 'var(--spd-fs-sm)', color: p.ready ? 'var(--venom-hi)' : '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {p.isBot ? 'AI Ready' : !p.connected ? 'Offline' : p.spectator ? 'Watching' : p.ready ? 'Ready' : 'Waiting…'}
                    {isHost && lobby.phase === 'lobby' && p.isBot && (
                      <button
                        className="spd-btn"
                        style={{ padding: '1px 6px', fontSize: 'var(--spd-fs-xs)' }}
                        onClick={() => client.removeBot(p.playerId)}
                      >
                        <UiIcon name="close" size={14} />
                      </button>
                    )}
                  </span>
                </div>
              ))}
            </div>

            {/* Lobby Actions */}
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              {me && !me.spectator && lobby.phase === 'lobby' && (
                <button className="spd-btn" onClick={() => client.setReady(!me.ready)}>
                  {me.ready ? 'Cancel Ready' : 'Ready Up'}
                </button>
              )}
              {isHost && lobby.phase === 'lobby' && (
                <>
                  {lobby.players.filter((p) => !p.spectator).length < lobby.settings.maxPlayers && (
                    <button className="spd-btn" onClick={() => client.addBot()}>
                      Add Bot
                    </button>
                  )}
                  <button
                    className="spd-btn spd-btn-accent"
                    onClick={async () => {
                      const res = await client.startGame(false);
                      if (!res.ok) setError(res.error || 'Could not start.');
                      else onClose();
                    }}
                  >
                    {modeOf(lobby.settings) === 'coop' ? 'Start Co-op Dungeon' : `${MODE_META[modeOf(lobby.settings)].icon} Start ${MODE_META[modeOf(lobby.settings)].name}`}
                  </button>
                  {lobby.hasSavedCampaign && (
                    <button
                      className="spd-btn"
                      onClick={async () => {
                        const res = await client.startGame(true);
                        if (!res.ok) setError(res.error || 'Could not resume.');
                        else onClose();
                      }}
                    >
                      Resume Saved Campaign
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const TradeModal: React.FC<{
  allies: CoopHero[];
  initialTargetId?: string;
  items: Item[];
  onGive: (targetHeroId: string, itemId: string, quantity: number) => Promise<{ ok: boolean; error?: string }> | void;
  getDisplayName: (item: Item) => string;
  getDisplayColor: (item: Item) => string;
  onClose: () => void;
  /** #2636: straight into their quick slot, when standing right beside them. */
  me?: { x: number; y: number };
  onHand?: (ally: CoopHero, itemId: string) => Promise<{ ok: boolean; error?: string }>;
}> = ({ allies, initialTargetId, items, onGive, me, onHand, getDisplayName, getDisplayColor, onClose }) => {
  const [targetId, setTargetId] = useState<string>(allies.find((ally) => ally.id === initialTargetId)?.id ?? allies[0]?.id ?? '');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const tradable = items.filter((i) => i.templateId !== 'amulet_of_yendor');
  const selected = tradable.find((item) => item.id === selectedId);
  const target = allies.find((ally) => ally.id === targetId);
  const equipped = selected?.category === 'weapon' ? target?.equipment.weapon : selected?.category === 'armor' ? target?.equipment.armor : undefined;

  return (
    <div className="spd-modal-backdrop" onClick={() => { if (!busy) onClose(); }}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="trade" size={20} /> Trade with Nearby Teammates</h3>
          <button className="spd-btn" disabled={busy} onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        {allies.length === 0 ? (
          <p className="spd-hint-line">Move within 2 tiles of a teammate to trade items.</p>
        ) : (
          <>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
              {allies.map((a) => (
                <button
                  key={a.id}
                  className={`spd-btn ${targetId === a.id ? 'spd-btn-accent' : ''}`}
                  disabled={busy}
                  onClick={() => { setTargetId(a.id); setError(''); }}
                >
                  <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: a.color }} />
                  {a.playerName} ({HERO_CLASS_DEFS[a.heroClass].icon})
                </button>
              ))}
            </div>
            {selected ? (
              <div className="spd-inspect-box" data-testid="trade-confirmation">
                <strong>Give {getDisplayName(selected)} to {target?.playerName ?? 'your teammate'}?</strong>
                {equipped && <p className="spd-hint-line">Their equipped {selected.category}: {getDisplayName(equipped)}</p>}
                {selected.stackable && selected.quantity > 1 && (
                  <label> Quantity <input aria-label="Quantity to give" type="number" min={1} max={selected.quantity} value={quantity}
                    disabled={busy} onChange={(event) => setQuantity(Number(event.target.value))} /></label>
                )}
                {error && <p role="alert" className="spd-hint-line">{error}</p>}
                <div className="spd-action-row">
                  <button className="spd-btn" disabled={busy} onClick={() => { setSelectedId(null); setError(''); }}>Cancel</button>
                  <button className="spd-btn spd-btn-accent" disabled={busy || !target || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > selected.quantity}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        const result = await onGive(targetId, selected.id, quantity);
                        if (!result || result.ok) onClose();
                        else setError(result.error ?? 'The item could not be given.');
                      } catch {
                        setError('Could not reach the party. Check your connection and try again.');
                      } finally {
                        setBusy(false);
                      }
                    }}>
                    {busy ? 'Sending…' : 'Confirm gift'}
                  </button>
                  {onHand && me && target && selected.category !== 'armor' && Math.max(Math.abs(target.x - me.x), Math.abs(target.y - me.y)) <= 1 && (
                    <button className="spd-btn" disabled={busy} title="Put it in their quick slot, ready to use. If their slots are full they are asked first."
                      onClick={async () => {
                        setBusy(true);
                        const result = await onHand(target, selected.id).catch(() => ({ ok: false, error: 'Could not reach the party. Check your connection and try again.' }));
                        setBusy(false);
                        if (result.ok) onClose();
                        else setError(result.error ?? 'The item could not be given.');
                      }}>
                      Straight to hand
                    </button>
                  )}
                </div>
              </div>
            ) : tradable.length === 0 ? (
              <p className="spd-hint-line">No tradable items in your backpack.</p>
            ) : (
              <div className="spd-inv-grid">
                {tradable.map((it) => (
                  <button
                    key={it.id}
                    className="spd-item-card"
                    onClick={() => {
                      if (!targetId) return;
                      setSelectedId(it.id);
                      setQuantity(it.stackable ? 1 : it.quantity);
                      setError('');
                    }}
                  >
                    <span className="tw-slot">
                      <ItemIcon item={it} displayColor={getDisplayColor(it)} size={32} />
                      {it.quantity > 1 && <span className="spd-badge-tr spd-badge-qty">×{it.quantity}</span>}
                    </span>
                    <strong>{getDisplayName(it)}</strong>
                    <span className="spd-hint-line" style={{ fontSize: 'var(--spd-fs-xs)' }}>Give → {allies.find((a) => a.id === targetId)?.playerName}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
