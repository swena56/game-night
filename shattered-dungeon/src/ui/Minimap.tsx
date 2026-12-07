import React, { useEffect, useRef } from 'react';
import { TileType, type DungeonFloor, type Hero } from '../core/types';

interface MinimapProps {
  floor: DungeonFloor;
  hero: Hero;
  allies?: { x: number; y: number; color: string; dead?: boolean }[];
  version: number;
}

export const Minimap: React.FC<MinimapProps> = ({ floor, hero, allies = [], version }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 4;
    canvas.width = floor.width * scale;
    canvas.height = floor.height * scale;

    ctx.fillStyle = '#0a0c0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const cell = floor.tiles[y * floor.width + x];
        if (!cell.explored) continue;
        let color = '#4b5563';
        switch (cell.type) {
          case TileType.Wall:
          case TileType.DoorSecret:
            color = '#272c33';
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
          case TileType.DoorOpen:
            color = '#a16207';
            break;
          case TileType.DoorLocked:
          case TileType.BossExitLocked:
            color = '#eab308';
            break;
          case TileType.StairsDown:
            color = '#38bdf8';
            break;
          case TileType.StairsUp:
            color = '#facc15';
            break;
          case TileType.AlchemyPot:
            color = '#22d3ee';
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

    // Ground items
    ctx.fillStyle = '#fde047';
    for (const gi of floor.groundItems) {
      if (floor.tiles[gi.y * floor.width + gi.x]?.explored) {
        ctx.fillRect(gi.x * scale + 1, gi.y * scale + 1, 2, 2);
      }
    }

    // Visible enemies
    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      if (floor.tiles[e.y * floor.width + e.x]?.visible) {
        ctx.fillStyle = e.isBoss ? '#39ff14' : '#ef4444';
        ctx.fillRect(e.x * scale, e.y * scale, scale, scale);
      }
    }

    // Teammates (in Co-op)
    for (const a of allies) {
      if (a.dead) continue;
      ctx.fillStyle = a.color;
      ctx.fillRect(a.x * scale, a.y * scale, scale, scale);
    }

    // Hero
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(hero.x * scale, hero.y * scale, scale, scale);
  }, [floor, hero.x, hero.y, allies, version]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 128, height: 128, imageRendering: 'pixelated', display: 'block', borderRadius: 4 }}
    />
  );
};
