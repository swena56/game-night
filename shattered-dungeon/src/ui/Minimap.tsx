import React, { useEffect, useRef, useState } from 'react';
import { TileType, type DungeonFloor, type Hero } from '../core/types';

interface MinimapProps {
  floor: DungeonFloor;
  hero: Hero;
  allies?: { x: number; y: number; color: string; dead?: boolean }[];
  version: number;
  onNavigate?: (x: number, y: number) => void;
}

export const Minimap: React.FC<MinimapProps> = ({ floor, hero, allies = [], version, onNavigate }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showLegend, setShowLegend] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 5;
    canvas.width = floor.width * scale;
    canvas.height = floor.height * scale;

    ctx.fillStyle = '#090b0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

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
            color = '#242930';
            break;
          case TileType.Water:
            color = '#1e786c';
            break;
          case TileType.Lava:
            color = '#ea580c';
            break;
          case TileType.Chasm:
            color = '#050608';
            break;
          case TileType.Barricade:
            color = '#92400e';
            break;
          case TileType.Crystal:
          case TileType.PylonActive:
            color = '#38bdf8';
            break;
          case TileType.HighGrass:
          case TileType.Grass:
            color = '#3b7a44';
            break;
          case TileType.DoorClosed:
            color = '#b45309';
            if (hasUnexploredNeighbor(x, y)) unexploredDoors.push({ x, y });
            break;
          case TileType.DoorOpen:
            color = '#92400e';
            break;
          case TileType.DoorLocked:
          case TileType.BossExitLocked:
            color = '#eab308';
            unexploredDoors.push({ x, y });
            break;
          case TileType.StairsDown:
            color = '#0284c7';
            stairsDownPos.push({ x, y });
            break;
          case TileType.StairsUp:
            color = '#a16207';
            stairsUpPos.push({ x, y });
            break;
          case TileType.AlchemyPot:
            color = '#0e7490';
            alchemyPos.push({ x, y });
            break;
          case TileType.TrapRevealed:
            color = '#f97316';
            break;
          default:
            color = cell.visible ? '#78848c' : '#3d454d';
        }
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }

    // Highlight unexplored doors with bright amber border (#2568)
    for (const d of unexploredDoors) {
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(d.x * scale - 0.5, d.y * scale - 0.5, scale + 1, scale + 1);
    }

    // Shop area icon ($)
    if (floor.shopItems.length > 0) {
      const s0 = floor.shopItems[0];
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
      ctx.fillStyle = '#38bdf8';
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

    // Visible enemies (Boss = neon green, Elite = magenta/gold, Normal = red)
    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      if (floor.tiles[e.y * floor.width + e.x]?.visible) {
        ctx.fillStyle = e.isBoss ? '#39ff14' : e.isElite ? '#e879f9' : '#ef4444';
        ctx.fillRect(e.x * scale, e.y * scale, scale, scale);
      }
    }

    // Teammates (in Co-op)
    for (const a of allies) {
      if (a.dead) continue;
      ctx.fillStyle = a.color;
      ctx.fillRect(a.x * scale, a.y * scale, scale, scale);
    }

    // Hero (bright white with dark outline)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(hero.x * scale, hero.y * scale, scale, scale);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.strokeRect(hero.x * scale, hero.y * scale, scale, scale);
  }, [floor, hero.x, hero.y, allies, version]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onNavigate || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    const tx = Math.floor(rx * floor.width);
    const ty = Math.floor(ry * floor.height);
    if (tx >= 0 && ty >= 0 && tx < floor.width && ty < floor.height) {
      if (floor.tiles[ty * floor.width + tx]?.explored) {
        onNavigate(tx, ty);
      }
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        title="Click any explored tile on the minimap to auto-walk there"
        style={{
          width: 140,
          height: 140,
          imageRendering: 'pixelated',
          display: 'block',
          borderRadius: 4,
          cursor: onNavigate ? 'pointer' : 'default',
        }}
      />
      <button
        type="button"
        onClick={(ev) => {
          ev.stopPropagation();
          setShowLegend((v) => !v);
        }}
        title="Toggle minimap legend"
        style={{
          position: 'absolute',
          top: 3,
          right: 3,
          width: 18,
          height: 18,
          borderRadius: 4,
          border: '1px solid #57534e',
          background: 'rgba(15, 23, 42, 0.85)',
          color: '#e2e8f0',
          fontSize: 10,
          fontWeight: 800,
          cursor: 'pointer',
          padding: 0,
          lineHeight: '16px',
        }}
      >
        ?
      </button>
      {showLegend && (
        <div
          style={{
            marginTop: 5,
            padding: '5px 6px',
            background: 'rgba(12, 14, 18, 0.94)',
            border: '1px solid #44403c',
            borderRadius: 4,
            fontSize: 10,
            color: '#d6d3d1',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '2px 6px',
            lineHeight: 1.35,
          }}
        >
          <span><b style={{ color: '#38bdf8' }}>▼</b> Stairs Dn</span>
          <span><b style={{ color: '#facc15' }}>▲</b> Stairs Up</span>
          <span><b style={{ color: '#10b981' }}>$</b> Shop</span>
          <span><b style={{ color: '#d97706' }}>■</b> Chest</span>
          <span><b style={{ color: '#fde047' }}>◆</b> Key</span>
          <span><b style={{ color: '#fb923c' }}>□</b> New Door</span>
          <span><b style={{ color: '#ef4444' }}>■</b> Foe</span>
          <span><b style={{ color: '#e879f9' }}>■</b> Elite</span>
        </div>
      )}
    </div>
  );
};
