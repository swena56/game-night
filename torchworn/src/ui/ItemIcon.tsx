import { isSmallGear, isTrinket } from '../core/equipment';
import { ACTIVATED_ARTIFACTS } from '../core/expansionItems';
import React, { useEffect, useState } from 'react';
import type { Item } from '../core/types';
import type { UiIconName } from './UiIcon';

type ThumbModule = {
  getCachedItemThumbnail: (item: Item, displayColor: string) => string | null;
  requestItemThumbnail: (item: Item, displayColor: string, onDone: (url: string | null) => void) => () => void;
};
let loadedThumbMod: ThumbModule | null = null;
let thumbPromise: Promise<ThumbModule | null> | null = null;

function ensureThumbMod(): Promise<ThumbModule | null> {
  if (loadedThumbMod) return Promise.resolve(loadedThumbMod);
  return (thumbPromise ??= import('../render/itemThumbnails')
    .then((m) => {
      loadedThumbMod = {
        getCachedItemThumbnail: m.getCachedItemThumbnail,
        requestItemThumbnail: m.requestItemThumbnail,
      };
      return loadedThumbMod;
    })
    .catch(() => null));
}

export interface ItemIconProps {
  item: Item;
  displayColor: string;
  size?: number;
  prefer3D?: boolean;
}

/**
 * Cohesive fantasy RPG item artwork: renders the existing 3D item model into a
 * transparent, consistently lit thumbnail when WebGL is available, with a
 * hand-crafted SVG fallback. Preserves unidentified item appearances.
 */
export const ItemIcon: React.FC<ItemIconProps> = ({ item, displayColor, size = 32, prefer3D = true }) => {
  const tpl = item.templateId;
  const col = displayColor || item.color || '#cbd5e1';
  const sig = `${tpl}:${item.category}:${item.identified ? 1 : 0}:${col}`;
  const [thumbModReady, setThumbModReady] = useState(() => Boolean(loadedThumbMod));
  const [asyncThumb, setAsyncThumb] = useState<{ sig: string; url: string } | null>(null);

  const cachedUrl = prefer3D && loadedThumbMod ? loadedThumbMod.getCachedItemThumbnail(item, col) : null;

  useEffect(() => {
    if (!prefer3D) return;
    if (cachedUrl) return;
    let alive = true;
    let cancel: (() => void) | undefined;
    void ensureThumbMod().then((mod) => {
      if (!alive || !mod) return;
      if (!thumbModReady) setThumbModReady(true);
      const hit = mod.getCachedItemThumbnail(item, col);
      if (hit) {
        setAsyncThumb({ sig, url: hit });
        return;
      }
      cancel = mod.requestItemThumbnail(item, col, (url) => {
        if (alive && url) setAsyncThumb({ sig, url });
      });
    });
    return () => {
      alive = false;
      cancel?.();
    };
  }, [prefer3D, thumbModReady, cachedUrl, sig, item.templateId, item.category, item.identified, col]);

  const thumbUrl = prefer3D ? (cachedUrl ?? (asyncThumb?.sig === sig ? asyncThumb.url : null)) : null;

  if (thumbUrl) {
    return (
      <img
        src={thumbUrl}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        draggable={false}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'block',
          flexShrink: 0,
          filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.62))',
          pointerEvents: 'none',
        }}
      />
    );
  }

  const renderGlyph = () => {
    // Special class & unique artifacts first
    if (tpl === 'amulet_of_yendor') {
      return (
        <>
          <path d="M16 4 L20 10 L16 14 L12 10 Z" fill="#fde047" stroke="#b45309" strokeWidth="1.4" />
          <circle cx="16" cy="20" r="7" fill="#facc15" stroke="#92400e" strokeWidth="1.8" />
          <polygon points="16,15 19.5,20 16,25 12.5,20" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="16" cy="20" r="1.6" fill="#fef08a" />
        </>
      );
    }
    if (tpl === 'cloak_of_shadows') {
      return (
        <>
          <path d="M16 4 C11 4 8 8 7 14 L5 27 L12 24 L16 28 L20 24 L27 27 L25 14 C24 8 21 4 16 4 Z" fill="#4c1d95" stroke="#c084fc" strokeWidth="1.5" />
          <path d="M12 11 C13.5 8.5 18.5 8.5 20 11 C18.5 14 13.5 14 12 11 Z" fill="#1e1b4b" />
          <circle cx="14.2" cy="11.2" r="1" fill="#e9d5ff" />
          <circle cx="17.8" cy="11.2" r="1" fill="#e9d5ff" />
        </>
      );
    }
    if (tpl === 'spirit_bow') {
      return (
        <>
          <path d="M9 5 C21 8 21 24 9 27" fill="none" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="9" y1="6" x2="9" y2="26" stroke="#a7f3d0" strokeWidth="1.2" />
          <line x1="7" y1="16" x2="25" y2="16" stroke="#fde047" strokeWidth="1.8" />
          <polygon points="26,16 21,13 21,19" fill="#fef08a" />
        </>
      );
    }
    if (tpl === 'holy_tome') {
      return (
        <>
          <rect x="7" y="5" width="18" height="22" rx="2.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <line x1="11" y1="5" x2="11" y2="27" stroke="#b45309" strokeWidth="1.6" />
          <path d="M18 10 V21 M14.5 14.5 H21.5" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    }
    if (tpl === 'artifact_stormglass') {
      return (
        <>
          <path d="M13 4 H19 V9 L24 22 C25 25 23 28 20 28 H12 C9 28 7 25 8 22 L13 9 Z" fill="#0c4a6e" fillOpacity="0.55" stroke="#7dd3fc" strokeWidth="1.6" />
          <path d="M10.5 19 H21.5 L23 23 C23.5 25 22 26.5 20 26.5 H12 C10 26.5 8.5 25 9 23 Z" fill="#38bdf8" fillOpacity="0.6" />
          <path d="M17 11 L14 17 H17.5 L15 23" fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="12" y="3" width="8" height="2.4" rx="1" fill="#475569" />
        </>
      );
    }
    if (tpl === 'artifact_gloamreaver') {
      return (
        <>
          <circle cx="16" cy="16" r="11" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.6" />
          <path d="M19 7 A9 9 0 1 0 19 25 A11 11 0 0 1 19 7 Z" fill="#c7d2fe" />
          <circle cx="21" cy="12" r="1.2" fill="#e0e7ff" /><circle cx="23" cy="18" r="0.9" fill="#e0e7ff" />
        </>
      );
    }
    if (tpl === 'artifact_governor') {
      return (
        <>
          <circle cx="16" cy="16" r="10" fill="#78350f" stroke="#fbbf24" strokeWidth="1.6" />
          <path d="M16 3.5 V7 M16 25 V28.5 M3.5 16 H7 M25 16 H28.5 M7.2 7.2 L9.6 9.6 M22.4 22.4 L24.8 24.8 M24.8 7.2 L22.4 9.6 M9.6 22.4 L7.2 24.8" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16" cy="16" r="4" fill="#fde68a" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="12.5" cy="13" r="1.6" fill="#f59e0b" /><circle cx="19.5" cy="19" r="1.6" fill="#f59e0b" />
        </>
      );
    }
    if (tpl === 'artifact_prism') {
      return (
        <>
          <polygon points="16,4 27,26 5,26" fill="#f0abfc" fillOpacity="0.35" stroke="#f5d0fe" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M2 17 L13 16" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M19 15 L30 9 M19 17 L30 21" stroke="#e879f9" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="16,9 21,19 11,19" fill="#fdf4ff" fillOpacity="0.5" />
        </>
      );
    }
    if (tpl === 'artifact_emberbox') {
      return (
        <>
          <rect x="6" y="11" width="20" height="14" rx="2" fill="#7c2d12" stroke="#fdba74" strokeWidth="1.5" />
          <path d="M6 11 L8 7 H24 L26 11" fill="#9a3412" stroke="#fdba74" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="14" y="15" width="4" height="4" rx="1" fill="#fbbf24" />
          <path d="M16 3 C18 5 17.5 6.5 16 7.5 C14.5 6.5 14 5 16 3 Z" fill="#fb923c" />
        </>
      );
    }
    if (tpl === 'artifact_brinkdancer') {
      return (
        <>
          <path d="M5 9 C11 5 21 13 27 8 L27 13 C21 18 11 10 5 14 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1.2" />
          <path d="M14 12 L11 27 L14.5 24 L16 28 L17.5 24 L21 27 L18 12" fill="#be123c" stroke="#fda4af" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="16" cy="11.5" r="2.6" fill="#fde68a" stroke="#b45309" strokeWidth="1" />
        </>
      );
    }
    if (tpl === 'artifact_emberwake') {
      return (
        <>
          <path d="M12 6 Q16 2 20 6" fill="none" stroke="#c2410c" strokeWidth="1.8" />
          <path d="M9 9 H23 L21 24 H11 Z" fill="#431407" stroke="#fb923c" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 11 C20 15 19.5 19 16 22 C12.5 19 12 15 16 11 Z" fill="#f97316" />
          <path d="M16 15 C17.5 17 17.3 19 16 20.3 C14.7 19 14.5 17 16 15 Z" fill="#fef3c7" />
          <path d="M8 27 H24" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1.5 2.2" />
        </>
      );
    }
    if (tpl === 'artifact_mirrorcloth') {
      return (
        <>
          <path d="M7 5 H25 L23 27 L16 24 L9 27 Z" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M11 8 L14 22 M16 7 L18 21 M21 8 L20 22" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.2" />
          <path d="M3 12 L9 15 L3 18" fill="none" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    }
    if (tpl === 'artifact_ascetic') {
      return (
        <>
          <path d="M4 15 H28 C27 23 22 27 16 27 C10 27 5 23 4 15 Z" fill="#78716c" stroke="#d6d3d1" strokeWidth="1.5" />
          <ellipse cx="16" cy="15" rx="12" ry="2.6" fill="#44403c" stroke="#d6d3d1" strokeWidth="1.2" />
          <path d="M11 21 Q16 24 21 21" fill="none" stroke="#a8a29e" strokeWidth="1.1" />
          <circle cx="16" cy="9" r="1.3" fill="#e7e5e4" /><circle cx="12" cy="10.5" r="0.9" fill="#e7e5e4" />
        </>
      );
    }
    if (tpl === 'artifact_chains') {
      return (
        <>
          <ellipse cx="11" cy="21" rx="4.5" ry="3.2" transform="rotate(-45 11 21)" fill="none" stroke="#94a3b8" strokeWidth="2.4" />
          <ellipse cx="16" cy="16" rx="4.5" ry="3.2" transform="rotate(-45 16 16)" fill="none" stroke="#cbd5e1" strokeWidth="2.4" />
          <ellipse cx="21" cy="11" rx="4.5" ry="3.2" transform="rotate(-45 21 11)" fill="none" stroke="#e2e8f0" strokeWidth="2.4" />
        </>
      );
    }
    if (tpl === 'artifact_hourglass') {
      return (
        <>
          <rect x="8" y="4" width="16" height="2.6" rx="1" fill="#d97706" />
          <rect x="8" y="25.4" width="16" height="2.6" rx="1" fill="#d97706" />
          <path d="M10 6.6 L22 6.6 L16 15.5 Z" fill="#fef08a" fillOpacity="0.35" stroke="#fbbf24" strokeWidth="1.5" />
          <path d="M10 25.4 L22 25.4 L16 16.5 Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.5" />
        </>
      );
    }
    if (tpl === 'artifact_chalice') {
      return (
        <>
          <path d="M9 6 H23 L21 15 C20 18.5 12 18.5 11 15 Z" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.5" />
          <rect x="14.5" y="17.5" width="3" height="6.5" fill="#d97706" />
          <rect x="10.5" y="24" width="11" height="2.6" rx="1" fill="#f59e0b" />
        </>
      );
    }
    if (tpl === 'artifact_bell') {
      return (
        <>
          <rect x="14.5" y="3.5" width="3" height="4" rx="1" fill="#475569" />
          <path d="M9 22 C9 13 11 8 16 8 C21 8 23 13 23 22 Z" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="1.5" />
          <rect x="7" y="21.5" width="18" height="3" rx="1.2" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.2" />
          <circle cx="16" cy="26.5" r="2" fill="#fde68a" />
          <path d="M4 14 Q2.5 17 4 20 M28 14 Q29.5 17 28 20" fill="none" stroke="#bfdbfe" strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    }
    if (tpl === 'artifact_lantern') {
      return (
        <>
          <path d="M12 6 Q16 2 20 6" fill="none" stroke="#a16207" strokeWidth="1.8" />
          <rect x="10" y="7" width="12" height="3" rx="1" fill="#a16207" />
          <rect x="11" y="10" width="10" height="13" rx="2" fill="#fde047" fillOpacity="0.85" stroke="#854d0e" strokeWidth="1.5" />
          <path d="M16 13 C18 15.5 18 18 16 20 C14 18 14 15.5 16 13 Z" fill="#f97316" />
          <rect x="10" y="23" width="12" height="3" rx="1" fill="#a16207" />
        </>
      );
    }
    if (tpl === 'artifact_censer') {
      return (
        <>
          <line x1="16" y1="3" x2="16" y2="9" stroke="#78716c" strokeWidth="1.6" />
          <path d="M8 13 H24 L22 22 C21 25 11 25 10 22 Z" fill="#7c2d12" stroke="#fdba74" strokeWidth="1.5" />
          <rect x="9" y="10" width="14" height="3.5" rx="1.5" fill="#9a3412" stroke="#fdba74" strokeWidth="1.2" />
          <circle cx="13" cy="18" r="1.4" fill="#fb923c" />
          <circle cx="19" cy="18" r="1.4" fill="#fb923c" />
          <path d="M12 9 Q10 6 12 3 M20 9 Q22 6 20 3" fill="none" stroke="#d6d3d1" strokeWidth="1.2" strokeOpacity="0.7" />
        </>
      );
    }
    if (tpl === 'pack_strap') {
      return (
        <>
          <path d="M9 9 Q16 3 23 9 L24 25 Q16 28 8 25 Z" fill="#92400e" stroke="#fcd34d" strokeWidth="1.5" />
          <rect x="11" y="14" width="10" height="6" rx="1.5" fill="#b45309" stroke="#fcd34d" strokeWidth="1.2" />
          <path d="M16 15.5 V18.5 M14.5 17 H17.5" stroke="#fef3c7" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    }
    if (tpl === 'quest_keepsake') {
      return (
        <>
          <path d="M11 5 Q16 1 21 5" fill="none" stroke="#a16207" strokeWidth="1.6" />
          <circle cx="16" cy="17" r="9" fill="#fbbf24" stroke="#92400e" strokeWidth="1.8" />
          <circle cx="16" cy="17" r="5.5" fill="none" stroke="#92400e" strokeWidth="1.2" />
          <path d="M16 13.5 L17 16 L19.5 16.5 L17.5 18 L18 20.5 L16 19 L14 20.5 L14.5 18 L12.5 16.5 L15 16 Z" fill="#fef3c7" />
        </>
      );
    }
    if (tpl === 'artifact_horn') {
      return (
        <>
          <path d="M7 23 C12 24 20 18 24 8 C26 11 26 16 22 20 C17 25 10 26 7 23 Z" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
          <ellipse cx="22.5" cy="11.5" rx="3.2" ry="4.5" transform="rotate(-25 22.5 11.5)" fill="#78350f" stroke="#fbbf24" strokeWidth="1.3" />
          <circle cx="21" cy="12" r="1.7" fill="#ef4444" />
          <circle cx="23.5" cy="10" r="1.4" fill="#4ade80" />
        </>
      );
    }
    if (tpl === 'mages_staff') {
      return (
        <>
          <line x1="7" y1="26" x2="22" y2="11" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="23" cy="9" r="5" fill={col} stroke="#e0e7ff" strokeWidth="1.5" />
          <circle cx="21.5" cy="7.5" r="1.6" fill="#ffffff" fillOpacity="0.85" />
        </>
      );
    }
    if (tpl.startsWith('stone_')) {
      return (
        <>
          <polygon points="16,4 25,11 23,25 16,28 9,25 7,11" fill="#334155" stroke={col} strokeWidth="1.8" />
          <path d="M16 9 L19.5 15 L16 22 L12.5 15 Z" fill={col} />
        </>
      );
    }

    switch (item.category) {
      case 'weapon': {
        if (tpl.includes('gloves') || tpl.includes('knuckle')) {
          return (
            <>
              <rect x="8" y="9" width="16" height="14" rx="4" fill={col} stroke="#e2e8f0" strokeWidth="1.5" />
              <circle cx="11.5" cy="13" r="1.5" fill="#fde047" />
              <circle cx="16" cy="12.5" r="1.5" fill="#fde047" />
              <circle cx="20.5" cy="13" r="1.5" fill="#fde047" />
              <rect x="10" y="22" width="12" height="4" rx="1.5" fill="#57534e" />
            </>
          );
        }
        if (tpl.includes('axe') || tpl.includes('mace') || tpl.includes('cudgel') || tpl.includes('hammer') || tpl.includes('flail')) {
          return (
            <>
              <line x1="8" y1="25" x2="21" y2="12" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
              <path d="M15 7 C20 5 26 9 25 15 C22 16 18 14 16 11 Z" fill={col} stroke="#f8fafc" strokeWidth="1.4" />
            </>
          );
        }
        if (tpl.includes('spear') || tpl.includes('glaive')) {
          return (
            <>
              <line x1="6" y1="26" x2="20" y2="12" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
              <polygon points="27,5 22,15 17,10" fill={col} stroke="#f8fafc" strokeWidth="1.3" />
            </>
          );
        }
        // Swords, daggers, rapiers
        return (
          <>
            <polygon points="25,5 27,7 14,20 12,18" fill={col} stroke="#f8fafc" strokeWidth="1.3" />
            <line x1="10" y1="15" x2="17" y2="22" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="12" y1="20" x2="7" y2="25" stroke="#78350f" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="6.5" cy="25.5" r="2" fill="#facc15" />
          </>
        );
      }

      case 'armor':
        return (
          <>
            <path
              d="M9 7 L13 5 H19 L23 7 L26 13 L22 15 L21 26 H11 L10 15 L6 13 Z"
              fill={col}
              stroke="#e2e8f0"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M13 6 C14.5 9 17.5 9 19 6" fill="none" stroke="#1e293b" strokeWidth="1.6" />
            <line x1="16" y1="9" x2="16" y2="25" stroke="#0f172a" strokeOpacity="0.4" strokeWidth="1.5" />
            {item.hasSeal && (
              <circle cx="21" cy="19" r="3.4" fill="#ef4444" stroke="#fde047" strokeWidth="1.2" />
            )}
          </>
        );

      case 'head':
        return (
          <>
            <path d="M7 18 C7 9 11 6 16 6 C21 6 25 9 25 18 Z" fill={col} stroke="#e2e8f0" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="5" y="17.5" width="22" height="4.5" rx="2" fill={col} stroke="#e2e8f0" strokeWidth="1.4" />
            <path d="M12 22 V26 M20 22 V26" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'hands':
        return (
          <>
            <path d="M10 27 V15 C10 13.5 12 13.5 12 15 V8 C12 6.4 14.4 6.4 14.4 8 V7 C14.4 5.4 16.8 5.4 16.8 7 V8 C16.8 6.6 19.2 6.6 19.2 8.2 V10 C19.2 8.8 21.4 8.8 21.4 10.4 V20 L20 27 Z" fill={col} stroke="#e2e8f0" strokeWidth="1.4" strokeLinejoin="round" />
            <line x1="10" y1="23" x2="20.8" y2="23" stroke="#1e293b" strokeOpacity="0.6" strokeWidth="1.6" />
          </>
        );

      case 'feet':
        return (
          <>
            <path d="M10 5 H18 V17 C21 18 26 19 26 23.5 V25 H9.5 Z" fill={col} stroke="#e2e8f0" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="8.5" y="24.5" width="18.5" height="3" rx="1.2" fill="#3f3328" />
            <line x1="10" y1="9" x2="18" y2="9" stroke="#1e293b" strokeOpacity="0.55" strokeWidth="1.6" />
          </>
        );

      case 'ring':
        return (
          <>
            <circle cx="16" cy="18" r="7.5" fill="none" stroke="#eab308" strokeWidth="3.2" />
            <polygon points="16,5 21,10 16,14 11,10" fill={col} stroke="#fef08a" strokeWidth="1.3" />
            <circle cx="15" cy="9" r="1.2" fill="#ffffff" fillOpacity="0.85" />
          </>
        );

      case 'potion':
        return (
          <>
            <rect x="13" y="4.5" width="6" height="3.2" rx="1" fill="#a16207" />
            <rect x="12" y="7.5" width="8" height="3.5" rx="1" fill="#cbd5e1" fillOpacity="0.65" />
            <path
              d="M13 11 L8.5 18.5 C7.5 22.5 10.5 27 16 27 C21.5 27 24.5 22.5 23.5 18.5 L19 11 Z"
              fill="#1e293b"
              stroke="#e2e8f0"
              strokeWidth="1.5"
            />
            <path
              d="M10.4 18.2 C9.6 21.6 11.8 25.2 16 25.2 C20.2 25.2 22.4 21.6 21.6 18.2 Z"
              fill={col}
            />
            <circle cx="13.2" cy="20.5" r="1.5" fill="#ffffff" fillOpacity="0.65" />
          </>
        );

      case 'scroll':
        return (
          <>
            <rect x="8" y="6" width="16" height="20" rx="2.5" fill="#f5e6c8" stroke="#a88b5a" strokeWidth="1.6" />
            <rect x="6" y="5" width="20" height="3.2" rx="1.5" fill="#d4a373" stroke="#78350f" strokeWidth="1.1" />
            <rect x="6" y="23.8" width="20" height="3.2" rx="1.5" fill="#d4a373" stroke="#78350f" strokeWidth="1.1" />
            <line x1="11" y1="12" x2="21" y2="12" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="11" y1="16" x2="19" y2="16" stroke={col} strokeWidth="2" strokeLinecap="round" />
            <circle cx="19" cy="20" r="2.2" fill={col} />
          </>
        );

      case 'wand':
        return (
          <>
            <line x1="7" y1="25" x2="21" y2="11" stroke="#7c2d12" strokeWidth="3.2" strokeLinecap="round" />
            <polygon points="24,5 27,8 22,13 19,10" fill={col} stroke="#ffffff" strokeWidth="1.2" />
            <circle cx="25" cy="7" r="2.2" fill={col} fillOpacity="0.45" />
          </>
        );

      case 'fuel':
        return (
          <>
            <rect x="13" y="4" width="6" height="4" rx="1" fill="#78716c" stroke="#1e1b16" strokeWidth="1" />
            <path d="M12 8 L20 8 L20 11 C24 13 25 17 25 21 C25 26 21 29 16 29 C11 29 7 26 7 21 C7 17 8 13 12 11 Z" fill="#fde68a" fillOpacity="0.3" stroke="#e7e5e4" strokeWidth="1.5" />
            <path d="M8.6 19 C11 18 21 18 23.4 19 C24 24 21 27.5 16 27.5 C11 27.5 8 24 8.6 19 Z" fill={item.templateId === 'oil_flask_large' ? '#fbbf24' : '#f59e0b'} />
          </>
        );

      case 'food':
        if (item.templateId === 'trail_jerky') {
          return (
            <>
              <rect x="7" y="12" width="18" height="4.5" rx="2" fill="#92400e" stroke="#fde68a" strokeWidth="1.2" transform="rotate(-14 16 14)" />
              <rect x="7" y="17" width="18" height="4.5" rx="2" fill="#b45309" stroke="#fde68a" strokeWidth="1.2" transform="rotate(10 16 19)" />
            </>
          );
        }
        if (item.templateId === 'honeyed_stew') {
          return (
            <>
              <path d="M6 15 C6 23 11 26 16 26 C21 26 26 23 26 15 Z" fill="#78350f" stroke="#fde68a" strokeWidth="1.4" />
              <ellipse cx="16" cy="15" rx="10" ry="3.5" fill="#84cc16" stroke="#d9f99d" strokeWidth="1.1" />
              <path d="M12 10 Q13 7 12 5 M16 9 Q17 6 16 4 M20 10 Q21 7 20 5" stroke="#ecfccb" strokeWidth="1.3" fill="none" strokeLinecap="round" />
            </>
          );
        }
        if (item.templateId === 'meat_pie') {
          return (
            <>
              <ellipse cx="16" cy="18" rx="11" ry="6.5" fill="#d97706" stroke="#fef08a" strokeWidth="1.5" />
              <ellipse cx="16" cy="16" rx="9" ry="4.5" fill="#f59e0b" />
              <path d="M10 16 L22 16 M16 12.5 L16 19.5 M12 13.5 L20 18.5 M20 13.5 L12 18.5" stroke="#92400e" strokeWidth="1.1" />
            </>
          );
        }
        return (
          <>
            <ellipse cx="16" cy="17" rx="10" ry="7.5" fill="#b45309" stroke="#fde68a" strokeWidth="1.5" />
            <ellipse cx="16" cy="15.5" rx="7.5" ry="4.5" fill={col} />
            <path d="M12 14.5 L14 17 M16 14 L18 16.5 M20 14.5 L21 16.5" stroke="#fef3c7" strokeWidth="1.2" strokeLinecap="round" />
          </>
        );

      case 'seed':
        return (
          <>
            <path d="M16 6 C22 11 23 20 16 26 C9 20 10 11 16 6 Z" fill={col} stroke="#ecfccb" strokeWidth="1.5" />
            <line x1="16" y1="9" x2="16" y2="23" stroke="#14532d" strokeWidth="1.4" />
          </>
        );

      case 'thrown':
        return (
          <>
            <polygon points="25,7 16,18 14,16" fill={col} stroke="#f8fafc" strokeWidth="1.4" />
            <line x1="15" y1="17" x2="8" y2="24" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="7.5" cy="24.5" r="2.2" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
          </>
        );

      case 'key':
        return (
          <>
            <circle cx="11.5" cy="12" r="5" fill="none" stroke={col} strokeWidth="2.6" />
            <line x1="15.5" y1="15.5" x2="25" y2="25" stroke={col} strokeWidth="2.6" strokeLinecap="round" />
            <line x1="21" y1="21" x2="24" y2="18" stroke={col} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="23.5" y1="23.5" x2="26.5" y2="20.5" stroke={col} strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      default:
        return (
          <>
            <polygon points="16,5 25,16 16,27 7,16" fill={col} stroke="#f8fafc" strokeWidth="1.5" />
            <circle cx="16" cy="16" r="3" fill="#ffffff" fillOpacity="0.7" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.65))' }}
    >
      {renderGlyph()}
    </svg>
  );
};

export interface PrimaryActionMeta {
  label: string;
  icon: string;
  iconName: UiIconName;
  kind: 'equip' | 'unequip' | 'use' | 'zap' | 'throw' | 'cloak' | 'none';
}

export function getPrimaryActionMeta(item: Item, isEquipped: boolean): PrimaryActionMeta {
  if (isEquipped) {
    if (item.templateId === 'mages_staff') {
      return {
        label: `Zap Staff (${item.charges ?? 0}/${item.maxCharges ?? 4})`,
        icon: '',
        iconName: 'bolt',
        kind: 'zap',
      };
    }
    // a worn trinket with a power to call on: that comes first, taking it off is a button of its own
    if (item.templateId !== 'artifact_chains' && !ACTIVATED_ARTIFACTS.has(item.templateId)) return { label: 'Unequip', icon: '', iconName: 'rotateLeft', kind: 'unequip' };
  } else if (isTrinket(item)) return { label: 'Wear', icon: '', iconName: 'spark', kind: 'equip' };
  if (isSmallGear(item)) return { label: 'Wear', icon: '', iconName: 'shield', kind: 'equip' };
  if (item.category === 'weapon') return { label: 'Equip Weapon', icon: '', iconName: 'sword', kind: 'equip' };
  if (item.category === 'armor') return { label: 'Equip Armor', icon: '', iconName: 'shield', kind: 'equip' };
  if (item.category === 'ring') return { label: 'Equip Ring', icon: '', iconName: 'spark', kind: 'equip' };
  if (item.category === 'wand') {
    if (item.templateId === 'spirit_bow') return { label: 'Shoot Bow', icon: '', iconName: 'target', kind: 'zap' };
    if (item.templateId === 'holy_tome') {
      return { label: `Cast Spell (${item.charges ?? 0}/${item.maxCharges ?? 5})`, icon: '', iconName: 'spark', kind: 'zap' };
    }
    if (item.templateId === 'artifact_chains') {
      return { label: `Pull Chains (${item.charges ?? 0}/${item.maxCharges ?? 5})`, icon: '', iconName: 'target', kind: 'zap' };
    }
    return { label: `Zap Wand (${item.charges ?? 0}/${item.maxCharges ?? 0})`, icon: '', iconName: 'bolt', kind: 'zap' };
  }
  if (item.templateId === 'cloak_of_shadows') {
    return { label: `Activate Cloak (${item.charges ?? 0}/${item.maxCharges ?? 5})`, icon: '', iconName: 'sneak', kind: 'cloak' };
  }
  if (item.templateId === 'surveyors_chalk') return { label: `Mark the floor (${item.quantity} left)`, icon: '', iconName: 'spark', kind: 'use' };
  if (item.templateId === 'stillglass_ward') return { label: 'Raise the ward', icon: '', iconName: 'shield', kind: 'use' };
  if (item.templateId === 'lampblack_salt') return { label: 'Burn charges for oil', icon: '', iconName: 'spark', kind: 'use' };
  if (item.templateId === 'vigil_candle') return { label: 'Set it down, lit', icon: '', iconName: 'spark', kind: 'use' };
  if (item.templateId === 'wick_cordial') return { label: 'Drink the cordial', icon: '', iconName: 'potion', kind: 'use' };
  if (item.templateId === 'glassroot_lamp') return { label: 'Set down the lamp', icon: '', iconName: 'spark', kind: 'use' };
  if (ACTIVATED_ARTIFACTS.has(item.templateId)) {
    return { label: `Activate (${item.charges ?? 0}/${item.maxCharges ?? 0})`, icon: '', iconName: 'spark', kind: 'use' };
  }
  if (item.category === 'potion') return { label: 'Drink Potion', icon: '', iconName: 'potion', kind: 'use' };
  if (item.category === 'scroll') {
    if (item.templateId.startsWith('stone_')) return { label: 'Use Runestone', icon: '', iconName: 'spark', kind: 'use' };
    return { label: 'Read Scroll', icon: '', iconName: 'journal', kind: 'use' };
  }
  if (item.templateId.startsWith('rune_')) return { label: 'Set into gear', icon: '', iconName: 'spark', kind: 'use' };
  if (item.category === 'fuel') return { label: 'Refuel Torch', icon: '', iconName: 'oil', kind: 'use' };
  if (item.category === 'food') return { label: 'Eat Food', icon: '', iconName: 'food', kind: 'use' };
  if (item.category === 'seed') return { label: 'Plant / Use Seed', icon: '', iconName: 'spark', kind: 'use' };
  if (item.category === 'thrown') return { label: 'Throw', icon: '', iconName: 'target', kind: 'throw' };
  return { label: 'Passive Item', icon: '', iconName: 'spark', kind: 'none' };
}

export function getCategoryDisplayLabel(item: Item): string {
  if (isTrinket(item)) return 'Trinket';
  if (item.templateId.startsWith('artifact_') || item.templateId === 'cloak_of_shadows' || item.templateId === 'holy_tome' || item.templateId === 'spirit_bow') {
    return 'Relic';
  }
  if (item.templateId.startsWith('stone_')) return 'Runestone';
  switch (item.category) {
    case 'weapon': return item.tier ? `Tier ${item.tier} Weapon` : 'Weapon';
    case 'armor': return item.tier ? `Tier ${item.tier} Armor` : 'Armor';
    case 'head': return 'Helmet';
    case 'hands': return 'Gloves';
    case 'feet': return 'Boots';
    case 'ring': return 'Ring';
    case 'wand': return 'Wand';
    case 'potion': return 'Potion';
    case 'scroll': return 'Scroll';
    case 'food': return 'Food';
    case 'fuel': return 'Torch Fuel';
    case 'seed': return 'Seed';
    case 'thrown': return 'Thrown';
    case 'key': return 'Key';
    default: return 'Item';
  }
}
