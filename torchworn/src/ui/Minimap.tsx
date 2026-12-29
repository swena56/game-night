import { trapTab } from './focusNav';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { TileType, type DungeonFloor, type Hero } from '../core/types';
import { knownRouteEstimate } from '../core/exploration';
import { questKind } from '../core/quests';
import { UiIcon } from './UiIcon';

interface MinimapProps {
  floor: DungeonFloor;
  hero: Hero;
  allies?: { x: number; y: number; color: string; dead?: boolean }[];
  version: number | string;
  onNavigate?: (x: number, y: number) => void;
  onFollowRoute?: (path: { x: number; y: number }[]) => void;
  onMapNote?: (x: number, y: number, label: string) => void;
  /** CSS size of the square map box (#2587: the map zooms to the explored area so it fills this box). */
  size?: number;
  /** The Last Flame: dark tiles (shrouded) and soon-dark ones (red), and the hearth. */
  flame?: { dark: number[]; warn: number[]; hearth: { x: number; y: number } };
}

/** The explored part of the floor (plus a margin), as a square-ish window of at least 10 tiles. */
function exploredView(floor: DungeonFloor) {
  let x0 = floor.width, y0 = floor.height, x1 = -1, y1 = -1;
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) {
      if (!floor.tiles[y * floor.width + x].explored) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return { x: 0, y: 0, w: floor.width, h: floor.height };
  const pad = 1;
  x0 -= pad; y0 -= pad; x1 += pad + 1; y1 += pad + 1;
  const grow = (a: number, b: number, min: number, max: number) => {
    let lo = a, hi = b;
    if (hi - lo < min) {
      const extra = min - (hi - lo);
      lo -= Math.floor(extra / 2);
      hi += Math.ceil(extra / 2);
    }
    if (lo < 0) { hi -= lo; lo = 0; }
    if (hi > max) { lo -= hi - max; hi = max; }
    return [Math.max(0, lo), Math.min(max, hi)];
  };
  const [ax, bx] = grow(x0, x1, 10, floor.width);
  const [ay, by] = grow(y0, y1, 10, floor.height);
  return { x: ax, y: ay, w: bx - ax, h: by - ay };
}

/** Where the errand in hand (or its giver) is, only on ground already seen. Gold on the map, with a mark, not a hint. */
export function questMarks(floor: DungeonFloor): { x: number; y: number; giver: boolean }[] {
  const npc = floor.questNpc;
  if (!npc || npc.rewardClaimed) return [];
  const out = [{ x: npc.x, y: npc.y, giver: true }];
  if (npc.accepted && !npc.completed) {
    const kind = questKind(npc);
    if (kind === 'rescue' && !npc.prisonerFreed && npc.prisonerX !== undefined && npc.prisonerY !== undefined) out.push({ x: npc.prisonerX, y: npc.prisonerY, giver: false });
    if (kind === 'kindle') for (const s of floor.sconces ?? []) if (!s.lit && npc.kindleIds?.includes(s.id)) out.push({ x: s.fx, y: s.fy, giver: false });
  }
  return out.filter((m) => floor.tiles[m.y * floor.width + m.x]?.explored);
}

/** What is on the map right now, so the legend explains that and nothing else. */
function legendRows(floor: DungeonFloor): [mark: string, color: string, label: string][] {
  const seen = (x: number, y: number) => Boolean(floor.tiles[y * floor.width + x]?.explored);
  const kinds = new Set(floor.tiles.filter((t) => t.explored).map((t) => t.type));
  const foes = floor.enemies.filter((e) => e.hp > 0 && floor.tiles[e.y * floor.width + e.x]?.visible);
  const shop = floor.merchant?.closed ? undefined : floor.merchant?.slots[0] ?? floor.shopItems[0];
  const quests = questMarks(floor);
  const rows: [boolean, string, string, string][] = [
    [true, '●', '#ffffff', 'You'],
    [kinds.has(TileType.StairsDown), '▼', '#7cc4e8', floor.perilousStairs && seen(floor.perilousStairs.x, floor.perilousStairs.y) ? 'Way down (red: perilous)' : 'Way down'],
    [kinds.has(TileType.StairsUp), '▲', '#d8b56e', 'Way up'],
    [quests.length > 0, '!', '#ffd873', 'Errand'],
    [Boolean(shop && seen(shop.x, shop.y)), '$', '#8fc46b', 'Merchant'],
    [floor.chests.some((c) => !c.opened && seen(c.x, c.y)), '■', '#d98a2b', 'Chest'],
    [floor.groundItems.some((g) => g.item.category === 'key' && seen(g.x, g.y)), '◆', '#ffe27a', 'Key'],
    [floor.groundItems.some((g) => g.item.category !== 'key' && seen(g.x, g.y)), '▪', '#ffe27a', 'Something dropped'],
    [kinds.has(TileType.DoorClosed) || kinds.has(TileType.DoorLocked) || kinds.has(TileType.BossExitLocked), '□', '#f0a05a', 'Door not yet opened'],
    [kinds.has(TileType.AlchemyPot), '●', '#5cc7d6', 'Alchemy pot'],
    [Boolean(floor.landmark?.found), '◇', '#e7d9b8', 'Landmark'],
    [foes.some((e) => !e.isBoss && !e.isElite), '●', '#e8584a', 'Foe'],
    [foes.some((e) => e.isElite && !e.isBoss), '◆', '#e18cf0', 'Elite foe'],
    [foes.some((e) => e.isBoss), '■', '#ff6a52', 'Guardian'],
    [Boolean(floor.mapNotes?.length), '▪', '#fbbf24', 'Your reminder'],
  ];
  return rows.filter((r) => r[0]).map(([, a, b, c]) => [a, b, c]);
}

/** Hold a tile this long on the big map to open its route estimate and reminder instead of walking there. */
export const LONG_PRESS_MS = 450;

function mapSize(host: HTMLElement): number {
  return Math.max(1, Math.min(620, host.clientWidth - 46, Math.floor(host.clientHeight * 0.62)));
}

const MinimapInner: React.FC<MinimapProps> = ({ floor, hero, allies = [], version, onNavigate, onFollowRoute, onMapNote, size = 132, flame }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showLegend, setShowLegend] = useState(false);
  const [mapHost, setMapHost] = useState<HTMLElement | null>(null);
  const [expandedSize, setExpandedSize] = useState(size);
  const mapToolRef = useRef<HTMLButtonElement>(null);
  const mapDialogRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const expanded = mapHost !== null;
  const setExpanded = (open: boolean) => {
    const host = open ? canvasRef.current?.closest<HTMLElement>('.spd-root') : null;
    if (host) {
      restoreFocus.current = true;
      setExpandedSize(mapSize(host));
    }
    setMapHost(host ?? null);
  };
  const [mapZoom, setMapZoom] = useState(1);
  const [destination, setDestination] = useState<{ x: number; y: number; depth: number } | null>(null);
  const sluice = floor.puzzles?.find((p) => p.kind === 'sluice');
  const showValve = sluice?.kind === 'sluice' && !sluice.solved && floor.tiles[sluice.leverY * floor.width + sluice.leverX]?.explored;
  const showGate = sluice && floor.tiles[sluice.gateY * floor.width + sluice.gateX]?.explored;
  const mark = floor.inscription?.seen ? floor.inscription : undefined;
  const [noteText, setNoteText] = useState('');
  const viewRef = useRef({ k: 1, ox: 0, oy: 0 });
  /** When the current press on the map began (0 = none), to tell a tap (walk) from a long press (notes). */
  const pressRef = useRef(0);
  const skipClickRef = useRef(false);
  const renderSize = expanded ? expandedSize : size;

  useEffect(() => {
    if (!mapHost) {
      if (restoreFocus.current) mapToolRef.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
      return;
    }
    mapToolRef.current?.focus({ preventScroll: true });
    const observer = new ResizeObserver(() => setExpandedSize(mapSize(mapHost)));
    observer.observe(mapHost);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && mapDialogRef.current && trapTab(mapDialogRef.current, e)) {
        e.stopImmediatePropagation();
      }
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        e.preventDefault();
        setMapHost(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', onKey, true);
    };
  }, [mapHost]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw in 5px-per-tile units, scaled so the explored window fills the box (#2587).
    const scale = 5;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(renderSize * dpr);
    canvas.width = px;
    canvas.height = px;
    const view = exploredView(floor);
    const zoom = expanded ? mapZoom : 1;
    const k = (px / (Math.max(view.w, view.h) * scale)) * zoom;
    const ox = (px - view.w * scale * k) / 2 - view.x * scale * k;
    const oy = (px - view.h * scale * k) / 2 - view.y * scale * k;
    viewRef.current = { k, ox, oy };

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0a090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, ox, oy);

    const hasUnexploredNeighbor = (x: number, y: number) => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
          if (!floor.tiles[ny * floor.width + nx].explored) return true;
        }
      }
      return false;
    };

    // rooms are drawn a shade lighter than the passages between them
    const room = new Uint8Array(floor.width * floor.height);
    for (const r of floor.rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) room[y * floor.width + x] = 1;

    const stairsDownPos: { x: number; y: number }[] = [];
    const stairsUpPos: { x: number; y: number }[] = [];
    const unexploredDoors: { x: number; y: number }[] = [];
    const alchemyPos: { x: number; y: number }[] = [];

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const cell = floor.tiles[y * floor.width + x];
        if (!cell.explored) continue;
        let color = '#4b5563';
        switch (cell.type) {
          case TileType.Wall:
          case TileType.DoorSecret:
            color = '#2b272c';
            break;
          case TileType.Water:
            color = '#2d6670';
            break;
          case TileType.Ice:
            color = '#a5c9dc';
            break;
          case TileType.Lava:
            color = '#ea580c';
            break;
          case TileType.Ledge:
            color = '#9ca3af';
            break;
          case TileType.Basin:
            color = '#1e3a4a';
            break;
          case TileType.Crate:
            color = '#8b5a2b';
            break;
          case TileType.Pillar:
            color = '#78716c';
            break;
          case TileType.Brazier:
            color = '#fb923c';
            break;
          case TileType.Fungus:
            color = '#22d3ee';
            break;
          case TileType.PuffShroom:
            color = '#fbbf24';
            break;
          case TileType.Mirror:
            color = '#e0f2fe';
            break;
          case TileType.Chasm:
            color = '#050608';
            break;
          case TileType.Barricade:
            color = '#7c5230';
            break;
          case TileType.Crystal:
          case TileType.PylonActive:
            color = '#38bdf8';
            break;
          case TileType.HighGrass:
          case TileType.Grass:
            color = '#4d6640';
            break;
          case TileType.DoorClosed:
            color = '#a4682f';
            if (hasUnexploredNeighbor(x, y)) unexploredDoors.push({ x, y });
            break;
          case TileType.DoorOpen:
            color = '#7c5230';
            break;
          case TileType.SealedDoor:
            color = '#f59e0b';
            break;
          case TileType.DoorLocked:
          case TileType.BossExitLocked:
            color = '#eab308';
            unexploredDoors.push({ x, y });
            break;
          case TileType.StairsDown:
            color = floor.perilousStairs && floor.perilousStairs.x === x && floor.perilousStairs.y === y ? '#dc2626' : '#1f4a60';
            stairsDownPos.push({ x, y });
            break;
          case TileType.StairsUp:
            color = '#5c4a26';
            stairsUpPos.push({ x, y });
            break;
          case TileType.AlchemyPot:
            color = '#235059';
            alchemyPos.push({ x, y });
            break;
          case TileType.TrapRevealed:
            color = '#f97316';
            break;
          default:
            color = room[y * floor.width + x] ? (cell.visible ? '#9a9087' : '#575150') : cell.visible ? '#746b66' : '#403b3d';
        }
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }

    // The Last Flame: shroud what the dark has taken, paint red what it takes next, and mark the hearth
    if (flame) {
      ctx.fillStyle = 'rgba(12, 4, 28, 0.9)';
      for (const i of flame.dark) ctx.fillRect((i % floor.width) * scale, Math.floor(i / floor.width) * scale, scale, scale);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.6)';
      for (const i of flame.warn) ctx.fillRect((i % floor.width) * scale, Math.floor(i / floor.width) * scale, scale, scale);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(flame.hearth.x * scale + scale / 2, flame.hearth.y * scale + scale / 2, Math.max(2.5, scale * 0.9), 0, Math.PI * 2);
      ctx.fill();
    }

    // Highlight unexplored doors with bright amber border (#2568)
    for (const d of unexploredDoors) {
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(d.x * scale - 0.5, d.y * scale - 0.5, scale + 1, scale + 1);
    }

    // Shop area icon ($)
    const s0 = floor.merchant?.closed ? undefined : floor.merchant?.slots[0] ?? floor.shopItems[0];
    if (s0) {
      if (floor.tiles[s0.y * floor.width + s0.x]?.explored) {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(s0.x * scale - 1, s0.y * scale - 1, scale + 2, scale + 2);
        ctx.fillStyle = '#022c22';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', s0.x * scale + scale / 2, s0.y * scale + scale / 2 + 0.5);
      }
    }

    // Unopened chests (gold-trimmed amber box)
    for (const ch of floor.chests) {
      if (ch.opened) continue;
      if (!floor.tiles[ch.y * floor.width + ch.x]?.explored) continue;
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ch.x * scale - 1, ch.y * scale - 1, scale + 2, scale + 2);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.strokeRect(ch.x * scale - 1, ch.y * scale - 1, scale + 2, scale + 2);
    }

    // Ground items & Keys
    for (const gi of floor.groundItems) {
      if (!floor.tiles[gi.y * floor.width + gi.x]?.explored) continue;
      if (gi.item.category === 'key') {
        // Bright gold diamond for keys
        const cx = gi.x * scale + scale / 2;
        const cy = gi.y * scale + scale / 2;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 3.5);
        ctx.lineTo(cx + 3.5, cy);
        ctx.lineTo(cx, cy + 3.5);
        ctx.lineTo(cx - 3.5, cy);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(gi.x * scale + 1, gi.y * scale + 1, 3, 3);
      }
    }

    // Alchemy pot marker
    for (const a of alchemyPos) {
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(a.x * scale + scale / 2, a.y * scale + scale / 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stairs Down (▼ cyan triangle) & Stairs Up (▲ gold triangle)
    for (const s of stairsDownPos) {
      const cx = s.x * scale + scale / 2;
      const cy = s.y * scale + scale / 2;
      ctx.fillStyle = floor.perilousStairs && floor.perilousStairs.x === s.x && floor.perilousStairs.y === s.y ? '#f87171' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(cx - 3.5, cy - 2.5);
      ctx.lineTo(cx + 3.5, cy - 2.5);
      ctx.lineTo(cx, cy + 3.5);
      ctx.closePath();
      ctx.fill();
    }
    for (const s of stairsUpPos) {
      const cx = s.x * scale + scale / 2;
      const cy = s.y * scale + scale / 2;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 3.5);
      ctx.lineTo(cx + 3.5, cy + 2.5);
      ctx.lineTo(cx - 3.5, cy + 2.5);
      ctx.closePath();
      ctx.fill();
    }

    // A found landmark: a pale diamond, so the floor has a place to steer by
    const lm = floor.landmark;
    if (lm?.found) {
      const cx = (lm.x + lm.w / 2) * scale;
      const cy = (lm.y + lm.h / 2) * scale;
      const r = Math.max(3, scale * 1.2);
      ctx.fillStyle = '#e7d9b8';
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sluice: a wheel at the valve and a barred square at the vault. Keep the open gate marked for the trip back.
    if (sluice?.kind === 'sluice') {
      ctx.strokeStyle = '#66fff0';
      ctx.fillStyle = '#103441';
      ctx.lineWidth = 1.3;
      if (showValve) {
        const cx = (sluice.leverX + 0.5) * scale, cy = (sluice.leverY + 0.5) * scale;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.moveTo(cx - 3.5, cy);
        ctx.lineTo(cx + 3.5, cy);
        ctx.moveTo(cx, cy - 3.5);
        ctx.lineTo(cx, cy + 3.5);
        ctx.stroke();
      }
      if (showGate) {
        const cx = (sluice.gateX + 0.5) * scale, cy = (sluice.gateY + 0.5) * scale;
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
        ctx.strokeRect(cx - 3, cy - 3, 6, 6);
        if (!sluice.solved) {
          ctx.fillStyle = ctx.strokeStyle;
          ctx.fillRect(cx - 0.75, cy - 3, 1.5, 6);
        }
      }
    }

    // Mark the wall the party saw. The clue never paints the secret door or overwrites a player's notes.
    if (mark) {
      const cx = (mark.x + 0.5) * scale, cy = (mark.y + 0.5) * scale;
      ctx.fillStyle = mark.read ? '#c1aa7d' : '#ffdf89';
      ctx.fillRect(cx - 3, cy - 3.5, 6, 7);
      ctx.fillStyle = '#32241a';
      for (const dy of [-1.5, 0.5]) ctx.fillRect(cx - 2, cy + dy, 4, 1);
    }

    // The errand: its giver, and what they asked for once it has been seen
    for (const m of questMarks(floor)) {
      const cx = (m.x + 0.5) * scale, cy = (m.y + 0.5) * scale;
      ctx.fillStyle = '#ffd873';
      ctx.strokeStyle = '#1b1408';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b1408';
      ctx.fillRect(cx - 0.8, cy - 2.6, 1.6, 3.2);
      ctx.fillRect(cx - 0.8, cy + 1.3, 1.6, 1.4);
    }

    // Visible foes, told apart by shape as well as colour: dot, diamond (elite), framed square (guardian)
    for (const e of floor.enemies) {
      if (e.hp <= 0 || !floor.tiles[e.y * floor.width + e.x]?.visible) continue;
      const cx = (e.x + 0.5) * scale, cy = (e.y + 0.5) * scale;
      ctx.strokeStyle = '#14090a';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      if (e.isBoss) {
        ctx.fillStyle = '#ff6a52';
        ctx.rect(cx - 4, cy - 4, 8, 8);
      } else if (e.isElite) {
        ctx.fillStyle = '#e18cf0';
        ctx.moveTo(cx, cy - 3.6);
        ctx.lineTo(cx + 3.6, cy);
        ctx.lineTo(cx, cy + 3.6);
        ctx.lineTo(cx - 3.6, cy);
        ctx.closePath();
      } else {
        ctx.fillStyle = '#e8584a';
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    }

    // Teammates (in Co-op)
    for (const a of allies) {
      if (a.dead) continue;
      ctx.fillStyle = a.color;
      ctx.fillRect(a.x * scale, a.y * scale, scale, scale);
    }

    // Reminders, then the hero on top of everything
    for (const note of floor.mapNotes ?? []) {
      if (!floor.tiles[note.y * floor.width + note.x]?.explored) continue;
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(note.x * scale + 1, note.y * scale + 1, scale - 2, scale - 2);
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc((hero.x + 0.5) * scale, (hero.y + 0.5) * scale, 3.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fill();
  }, [floor, hero.x, hero.y, allies, version, renderSize, expanded, mapZoom, flame]);

  /** Tap = walk there (on the big map too, #2773); long press on the big map = route estimate + reminder form. */
  const mapTap = (clientX: number, clientY: number, held: boolean) => {
    if (!onNavigate || !canvasRef.current) return;
    const cv = canvasRef.current;
    const rect = cv.getBoundingClientRect();
    const cx = ((clientX - rect.left) / rect.width) * cv.width;
    const cy = ((clientY - rect.top) / rect.height) * cv.height;
    const { k, ox, oy } = viewRef.current;
    const tx = Math.floor((cx - ox) / (k * 5));
    const ty = Math.floor((cy - oy) / (k * 5));
    if (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height) return;
    if (!floor.tiles[ty * floor.width + tx]?.explored) return;
    if (expanded && held) {
      setDestination({ x: tx, y: ty, depth: floor.depth });
      setNoteText(floor.mapNotes?.find((n) => n.x === tx && n.y === ty)?.label ?? '');
      return;
    }
    if (expanded) {
      const estimate = mark?.x === tx && mark.y === ty ? null : knownRouteEstimate(floor, hero, tx, ty);
      setExpanded(false);
      setDestination(null);
      if (estimate && estimate.turns > 0 && onFollowRoute) onFollowRoute(estimate.path);
      else onNavigate(tx, ty);
      return;
    }
    onNavigate(tx, ty);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // a long press was already handled on pointer up (touch browsers often send no click after one)
    if (skipClickRef.current) { skipClickRef.current = false; return; }
    const held = pressRef.current > 0 && performance.now() - pressRef.current >= LONG_PRESS_MS;
    pressRef.current = 0;
    mapTap(e.clientX, e.clientY, held);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!expanded || pressRef.current <= 0 || performance.now() - pressRef.current < LONG_PRESS_MS) return;
    pressRef.current = 0;
    skipClickRef.current = true;
    window.setTimeout(() => { skipClickRef.current = false; }, 400);
    mapTap(e.clientX, e.clientY, true);
  };

  const tool = (label: string, icon: React.ReactNode, onClick: () => void, pressed?: boolean, ref?: React.Ref<HTMLButtonElement>) => (
    <button ref={ref} type="button" className="spd-mm-legend-btn" title={label} aria-label={label} aria-pressed={pressed} onClick={(ev) => { ev.stopPropagation(); onClick(); }}>{icon}</button>
  );
  const tree = (
    <div
      className={expanded ? 'tw-map-full' : 'tw-map'}
      onClick={
        expanded
          ? (ev) => {
              // a portal still bubbles React clicks to the phone's map wrapper, which folds the whole map away
              ev.stopPropagation();
              setExpanded(false);
            }
          : undefined
      }
    >
      <div ref={mapDialogRef} className="tw-map-window" aria-modal={expanded || undefined} role={expanded ? 'dialog' : undefined} aria-label={expanded ? 'Map' : undefined} onClick={expanded ? (ev) => ev.stopPropagation() : undefined}>
      <div className="spd-map-controls">
        {expanded && <h3>Map</h3>}
        {expanded && tool('Zoom out map', '−', () => setMapZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2))))}
        {expanded && tool('Zoom in map', '+', () => setMapZoom((z) => Math.min(2.25, +(z + 0.25).toFixed(2))))}
        {!expanded && tool('Minimap legend', <UiIcon name="help" size={14} />, () => setShowLegend((v) => !v), showLegend)}
        {tool(expanded ? 'Collapse map' : 'Expand full map', expanded ? <UiIcon name="close" size={16} /> : <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9 2h5v5M7 14H2V9M14 2 9.500 6.500M2 14l4.500-4.500" fill="none" stroke="currentColor" strokeWidth="2" /></svg>, () => { setExpanded(!expanded); setMapZoom(1); }, undefined, mapToolRef)}
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onPointerDown={() => { pressRef.current = performance.now(); }}
        onPointerUp={handlePointerUp}
        onContextMenu={expanded ? (ev) => ev.preventDefault() : undefined}
        title={expanded ? 'Tap an explored tile to walk there; hold it to preview the route or add a reminder' : 'Click any explored tile on the minimap to auto-walk there'}
        style={{ width: renderSize, height: renderSize, cursor: onNavigate ? 'pointer' : 'default' }}
      />
      {expanded && destination?.depth === floor.depth && (() => {
        const estimate = knownRouteEstimate(floor, hero, destination.x, destination.y);
        return (
          <div aria-live="polite" className="tw-map-note">
            {estimate ? `${estimate.hazardous ? 'Known hazards on route · ' : ''}Known route: about ${estimate.turns} turn${estimate.turns === 1 ? '' : 's'}` : 'No known route to that tile.'}
            <button type="button" className="spd-btn spd-btn-accent" onClick={() => { if (estimate && estimate.turns > 0 && onFollowRoute) onFollowRoute(estimate.path); else onNavigate?.(destination.x, destination.y); setExpanded(false); setDestination(null); }}>Walk</button>
            {onMapNote && <form onSubmit={(event) => { event.preventDefault(); onMapNote(destination.x, destination.y, noteText); }} className="tw-map-form">
              <input aria-label="Map reminder" placeholder="Add a reminder" maxLength={60} value={noteText} onChange={(event) => setNoteText(event.target.value)} />
              <button type="submit" className="spd-btn">Save note</button>
              {floor.mapNotes?.some((n) => n.x === destination.x && n.y === destination.y) && <button type="button" className="spd-btn" onClick={() => { setNoteText(''); onMapNote(destination.x, destination.y, ''); }}>Remove</button>}
            </form>}
          </div>
        );
      })()}
      {expanded && destination?.depth !== floor.depth && <div className="tw-map-note">Tap a tile to walk there. Hold it to preview the route{onMapNote ? ' or add a reminder' : ''}.</div>}
      {(showLegend || expanded) && (
        <ul className="tw-map-legend" aria-label="Map marks">
          {legendRows(floor).map(([glyph, color, label]) => <li key={label}><b style={{ color }} aria-hidden="true">{glyph}</b> {label}</li>)}
          {mark && <li><b style={{ color: '#ffdf89' }} aria-hidden="true">▤</b> Inscription</li>}
          {showValve && <li><b style={{ color: '#66fff0' }} aria-hidden="true">⊕</b> Valve</li>}
          {showGate && <li><b style={{ color: '#66fff0' }} aria-hidden="true">{sluice.solved ? '□' : '◫'}</b> {sluice.solved ? 'Open vault' : 'Flooded vault'}</li>}
        </ul>
      )}
      </div>
    </div>
  );
  return mapHost ? createPortal(tree, mapHost) : tree;
};

/**
 * Redraw only when what the map shows changed (polish plan phase 5): `version` is the caller's key for that (turn,
 * depth, positions), so a HUD refresh for a hover or a toast no longer repaints the canvas. onNavigate is read through
 * a ref by the caller, so an older copy is fine.
 */
export const Minimap = React.memo(MinimapInner, (a, b) => a.version === b.version && a.size === b.size && a.floor === b.floor);

/** A cheap fingerprint of what the map can show: explored tiles and their kinds (doors opening, traps revealed). */
export function mapExploredKey(floor: { tiles: { explored: boolean; type: number | string }[] }): string {
  let h = 0;
  let n = 0;
  for (let i = 0; i < floor.tiles.length; i++) {
    const t = floor.tiles[i];
    if (!t.explored) continue;
    n++;
    const code = typeof t.type === 'number' ? t.type : t.type.length;
    h = (Math.imul(h, 31) + i * 7 + code) | 0;
  }
  return `${n}.${h}`;
}
