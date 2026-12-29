import React from 'react';

/**
 * HUD and button icons drawn in the same hand-made SVG style as ItemIcon (#2584 item 12): a 32x32 grid, filled shapes
 * with darker outlines and round caps, so the HUD looks the same on every phone instead of mixing system emoji.
 */
export type UiIconName =
  | 'wait'
  | 'search'
  | 'sneak'
  | 'explore'
  | 'bag'
  | 'menu'
  | 'map'
  | 'rotateLeft'
  | 'rotateRight'
  | 'recenter'
  | 'wholeRoom'
  | 'sound'
  | 'mute'
  | 'settings'
  | 'kick'
  | 'door'
  | 'stairsDown'
  | 'stairsUp'
  | 'mind'
  | 'food'
  | 'torch'
  | 'oil'
  | 'gold'
  | 'strength'
  | 'skull'
  | 'photo'
  | 'journal'
  | 'debug'
  | 'target'
  | 'sword'
  | 'helmet'
  | 'gloves'
  | 'boots'
  | 'ring'
  | 'trinket'
  | 'scroll'
  | 'shield'
  | 'spark'
  | 'warning'
  | 'bolt'
  | 'chat'
  | 'ping'
  | 'gather'
  | 'help'
  | 'move'
  | 'trade'
  | 'save'
  | 'close'
  | 'check'
  | 'crown'
  | 'heart'
  | 'eye'
  | 'potion'
  | 'chevronDown'
  | 'chevronUp'
  | 'trash'
  | 'lock'
  | 'salvage'
  | 'key'
  | 'seed'
  | 'grid'
  | 'list'
  // hero classes
  | 'clsWarrior'
  | 'clsMage'
  | 'clsRogue'
  | 'clsHuntress'
  | 'clsDuelist'
  | 'clsCleric'
  // dungeon regions
  | 'rgSewers'
  | 'rgPrison'
  | 'rgCaves'
  | 'rgMetropolis'
  | 'rgHalls'
  // floor omens
  | 'omFlooded'
  | 'omDarkness'
  | 'omSwarm'
  | 'omTreasure'
  | 'omHaunted';

const OUT = '#1e1b16';

const GLYPHS: Record<UiIconName, React.ReactNode> = {
  wait: (
    <>
      <rect x="8" y="4" width="16" height="2.8" rx="1" fill="#d97706" stroke={OUT} strokeWidth="1" />
      <rect x="8" y="25.2" width="16" height="2.8" rx="1" fill="#d97706" stroke={OUT} strokeWidth="1" />
      <path d="M10 6.8 L22 6.8 L16 15.5 Z" fill="#fde68a" fillOpacity="0.4" stroke="#fbbf24" strokeWidth="1.6" />
      <path d="M10 25.2 L22 25.2 L16 16.5 Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.6" />
    </>
  ),
  search: (
    <>
      <circle cx="13.5" cy="13.5" r="7.5" fill="#bae6fd" fillOpacity="0.35" stroke="#e2e8f0" strokeWidth="2.6" />
      <circle cx="13.5" cy="13.5" r="7.5" fill="none" stroke={OUT} strokeWidth="0.8" />
      <line x1="19" y1="19" x2="26.5" y2="26.5" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 11 A4.5 4.5 0 0 1 14 9" fill="none" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  sneak: (
    <>
      <path d="M16 4 C10.5 4 7.5 8.5 7 14 L6 27 L26 27 L25 14 C24.5 8.5 21.5 4 16 4 Z" fill="#334155" stroke={OUT} strokeWidth="1.4" />
      <path d="M10.5 13 C12 10 20 10 21.5 13 C20 16 12 16 10.5 13 Z" fill="#0f172a" />
      <circle cx="13.6" cy="13" r="1.2" fill="#a5f3fc" />
      <circle cx="18.4" cy="13" r="1.2" fill="#a5f3fc" />
    </>
  ),
  explore: (
    <>
      <circle cx="16" cy="16" r="11.5" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
      <polygon points="16,6.5 19,16 16,25.5 13,16" fill="#ef4444" stroke={OUT} strokeWidth="0.8" />
      <polygon points="16,16 19,16 16,25.5 13,16" fill="#94a3b8" />
      <circle cx="16" cy="16" r="1.6" fill="#78350f" />
    </>
  ),
  bag: (
    <>
      <path d="M11 9 C11 5 21 5 21 9" fill="none" stroke="#78350f" strokeWidth="2.2" />
      <path d="M7 11 Q16 8 25 11 L26 25 Q16 29 6 25 Z" fill="#a16207" stroke={OUT} strokeWidth="1.5" />
      <path d="M7.5 15 Q16 12.5 24.5 15" fill="none" stroke="#78350f" strokeWidth="1.6" />
      <rect x="14" y="14" width="4" height="4" rx="1" fill="#fbbf24" stroke={OUT} strokeWidth="0.8" />
    </>
  ),
  menu: (
    <>
      <circle cx="8" cy="16" r="3" fill="#e2e8f0" stroke={OUT} strokeWidth="1.2" />
      <circle cx="16" cy="16" r="3" fill="#e2e8f0" stroke={OUT} strokeWidth="1.2" />
      <circle cx="24" cy="16" r="3" fill="#e2e8f0" stroke={OUT} strokeWidth="1.2" />
    </>
  ),
  map: (
    <>
      <path d="M4 8 L11 5 L21 8 L28 5 L28 24 L21 27 L11 24 L4 27 Z" fill="#fde68a" stroke="#92400e" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M11 5 V24 M21 8 V27" stroke="#d97706" strokeWidth="1.1" />
      <path d="M7 19 Q12 13 16 17 T25 12" fill="none" stroke="#b91c1c" strokeWidth="1.5" strokeDasharray="2 1.6" />
      <path d="M23 10 l3 3 M26 10 l-3 3" stroke="#b91c1c" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  rotateLeft: (
    <>
      <path d="M24 17 A8 8 0 1 1 16 9" fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
      <polygon points="16,4 22,9 16,14" fill="#e2e8f0" stroke={OUT} strokeWidth="0.8" />
    </>
  ),
  rotateRight: (
    <>
      <path d="M8 17 A8 8 0 1 0 16 9" fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
      <polygon points="16,4 10,9 16,14" fill="#e2e8f0" stroke={OUT} strokeWidth="0.8" />
    </>
  ),
  recenter: (
    <>
      <circle cx="16" cy="16" r="9" fill="none" stroke="#e2e8f0" strokeWidth="2.4" />
      <circle cx="16" cy="16" r="3.2" fill="#38bdf8" stroke={OUT} strokeWidth="0.9" />
      <path d="M16 3 V8 M16 24 V29 M3 16 H8 M24 16 H29" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  wholeRoom: (
    <>
      <path d="M5 11 V5 H11 M21 5 H27 V11 M27 21 V27 H21 M11 27 H5 V21" fill="none" stroke="#e2e8f0" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="11" y="11" width="10" height="10" rx="1.5" fill="#38bdf8" stroke={OUT} strokeWidth="1" />
    </>
  ),
  sound: (
    <>
      <path d="M5 12 H10 L17 6 V26 L10 20 H5 Z" fill="#cbd5e1" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M21 11 Q24 16 21 21 M24 8 Q29 16 24 24" fill="none" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  mute: (
    <>
      <path d="M5 12 H10 L17 6 V26 L10 20 H5 Z" fill="#94a3b8" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M21 12 L28 20 M28 12 L21 20" stroke="#f87171" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  settings: (
    <>
      <path
        d="M14 3 H18 L18.8 7 L22 8.4 L25.4 6.1 L28 8.8 L25.7 12.1 L27 15.2 L31 16 V18 L27 18.8 L25.7 22 L28 25.3 L25.3 28 L22 25.7 L18.8 27 L18 31 H14 L13.2 27 L10 25.7 L6.7 28 L4 25.3 L6.3 22 L5 18.8 L1 18 V16 L5 15.2 L6.3 12 L4 8.7 L6.7 6 L10 8.3 L13.2 7 Z"
        transform="translate(0 -1) scale(1 1)"
        fill="#94a3b8"
        stroke={OUT}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="4.5" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.4" />
    </>
  ),
  kick: (
    <>
      <path d="M9 4 H15 L15 17 L25 19 C28 19.5 28 25 25 25 H9 Z" fill="#92400e" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="8.5" y="25" width="18" height="3" rx="1" fill="#451a03" stroke={OUT} strokeWidth="1" />
      <path d="M2 14 H6 M1 19 H6" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  door: (
    <>
      <path d="M7 28 V9 A9 7 0 0 1 25 9 V28 Z" fill="#78350f" stroke={OUT} strokeWidth="1.6" />
      <path d="M12 9 V28 M16 6.3 V28 M20 9 V28" stroke="#451a03" strokeWidth="1.2" />
      <circle cx="21.5" cy="19" r="1.4" fill="#fbbf24" />
    </>
  ),
  stairsDown: (
    <>
      <path d="M4 8 H10 V14 H16 V20 H22 V26 H28 V28 H4 Z" fill="#64748b" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M22 5 V14 M18.5 10.5 L22 14 L25.5 10.5" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  stairsUp: (
    <>
      <path d="M28 8 H22 V14 H16 V20 H10 V26 H4 V28 H28 Z" fill="#64748b" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M10 14 V5 M6.5 8.5 L10 5 L13.5 8.5" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  lock: (
    <>
      <path d="M10 14 V10 A6 6 0 0 1 22 10 V14" fill="none" stroke="#a8a29e" strokeWidth="3" />
      <rect x="6.500" y="13.500" width="19" height="14" rx="1.500" fill="#b8955a" stroke={OUT} strokeWidth="1.400" />
      <path d="M16 18.500 V23" stroke={OUT} strokeWidth="2.600" strokeLinecap="round" />
    </>
  ),
  key: (
    <>
      <circle cx="10" cy="11" r="5.500" fill="none" stroke="#c9a25f" strokeWidth="3.200" />
      <path d="M14 15 L26 27 M21 22 L24.500 18.500 M24.500 25.500 L27.500 22.500" stroke="#c9a25f" strokeWidth="3.200" strokeLinecap="round" />
    </>
  ),
  seed: (
    <>
      <path d="M16 28 C16 20 16 18 16 14" stroke="#6f9c4e" strokeWidth="2.600" strokeLinecap="round" fill="none" />
      <path d="M16 16 C8 16 5 11 5 6 C12 5 16 9 16 16 Z" fill="#8cc063" stroke={OUT} strokeWidth="1.200" />
      <path d="M16 20 C24 20 27 15 27 10 C20 9 16 13 16 20 Z" fill="#6f9c4e" stroke={OUT} strokeWidth="1.200" />
    </>
  ),
  grid: (
    <path d="M5 5 H14 V14 H5 Z M18 5 H27 V14 H18 Z M5 18 H14 V27 H5 Z M18 18 H27 V27 H18 Z" fill="currentColor" />
  ),
  list: (
    <path d="M5 7 H27 V11 H5 Z M5 14 H27 V18 H5 Z M5 21 H27 V25 H5 Z" fill="currentColor" />
  ),
  salvage: (
    <>
      <path d="M5 21 H27 V24 L23 25.500 V28 H9 V25.500 L5 24 Z" fill="#78716c" stroke={OUT} strokeWidth="1.300" strokeLinejoin="round" />
      <path d="M18 17 L8.500 7.500" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
      <path d="M15 4 L25 14 L21.500 17.500 L11.500 7.500 Z" transform="translate(-3 -1)" fill="#d6cdbd" stroke={OUT} strokeWidth="1.300" strokeLinejoin="round" />
      <path d="M24 15 L28 13 M23 18.500 L27.500 19" stroke="#f0a05a" strokeWidth="1.600" strokeLinecap="round" />
    </>
  ),
  torch: (
    <>
      <path d="M14 17 L18 17 L17 29 L15 29 Z" fill="#92400e" stroke={OUT} strokeWidth="1" />
      <rect x="12.5" y="15" width="7" height="3" rx="1" fill="#57534e" stroke={OUT} strokeWidth="1" />
      <path d="M16 3 C19.5 7 22 10 20.5 13.5 C19.6 15.4 12.4 15.4 11.5 13.5 C10 10 12.5 7 16 3 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1" />
      <path d="M16 7.5 C17.8 9.6 18.6 11.4 17.8 13 C17.2 14 14.8 14 14.2 13 C13.4 11.4 14.2 9.6 16 7.5 Z" fill="#fde68a" />
    </>
  ),
  oil: (
    <>
      <rect x="13" y="4" width="6" height="4" rx="1" fill="#78716c" stroke={OUT} strokeWidth="1" />
      <path d="M12 8 L20 8 L20 11 C24 13 25 17 25 21 C25 26 21 29 16 29 C11 29 7 26 7 21 C7 17 8 13 12 11 Z" fill="#fde68a" fillOpacity="0.35" stroke="#e7e5e4" strokeWidth="1.6" />
      <path d="M8.6 19 C11 18 21 18 23.4 19 C24 24 21 27.5 16 27.5 C11 27.5 8 24 8.6 19 Z" fill="#f59e0b" />
    </>
  ),
  mind: (
    <>
      <path d="M2.5 16 C8 7.5 24 7.5 29.5 16 C24 24.5 8 24.5 2.5 16 Z" fill="#e2e8f0" stroke={OUT} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="5.6" fill="#7c6fd0" stroke={OUT} strokeWidth="1.2" />
      <circle cx="16" cy="16" r="2.5" fill="#14121f" />
      <circle cx="18.2" cy="13.8" r="1.2" fill="#fff" />
    </>
  ),
  food: (
    <>
      <path d="M8 22 C4 18 6 9 14 7 C22 5 27 11 24 17 C21.5 22 13 26 8 22 Z" fill="#b45309" stroke={OUT} strokeWidth="1.5" />
      <path d="M11 17 C11 13 15 10 19 11" fill="none" stroke="#fdba74" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 22 L4 27" stroke="#f5f5f4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="3.6" cy="27.6" r="1.8" fill="#f5f5f4" stroke={OUT} strokeWidth="0.7" />
    </>
  ),
  gold: (
    <>
      <ellipse cx="13" cy="22" rx="8" ry="3.5" fill="#ca8a04" stroke={OUT} strokeWidth="1.2" />
      <ellipse cx="13" cy="19" rx="8" ry="3.5" fill="#eab308" stroke={OUT} strokeWidth="1.2" />
      <ellipse cx="19" cy="13" rx="8" ry="3.5" fill="#facc15" stroke={OUT} strokeWidth="1.2" />
      <path d="M16 12.5 H22" stroke="#fef9c3" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  strength: (
    <>
      <path d="M6 23 C6 15 10 10 14 10 L16 6 L21 7 L19 12 C24 13 27 17 26 22 C25 27 9 28 6 23 Z" fill="#f59e0b" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 20 C14 17 19 17 21 19" fill="none" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  skull: (
    <>
      <path d="M16 4 C9 4 5.5 9 5.5 14.5 C5.5 18.5 8 20.5 9.5 21.5 V26 H22.5 V21.5 C24 20.5 26.5 18.5 26.5 14.5 C26.5 9 23 4 16 4 Z" fill="#e7e5e4" stroke={OUT} strokeWidth="1.5" />
      <circle cx="11.8" cy="14.5" r="3" fill={OUT} />
      <circle cx="20.2" cy="14.5" r="3" fill={OUT} />
      <path d="M14.5 21 L16 18.5 L17.5 21 Z" fill={OUT} />
      <path d="M13 26 V23 M16 26 V23 M19 26 V23" stroke={OUT} strokeWidth="1.1" />
    </>
  ),
  photo: (
    <>
      <path d="M4 10 H10 L12.5 6.5 H19.5 L22 10 H28 V26 H4 Z" fill="#475569" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="16" cy="17.5" r="5.5" fill="#0ea5e9" stroke="#e2e8f0" strokeWidth="1.8" />
      <circle cx="14.4" cy="16" r="1.4" fill="#e0f2fe" />
      <rect x="22.5" y="12" width="3" height="2" rx="0.5" fill="#fbbf24" />
    </>
  ),
  journal: (
    <>
      <rect x="7" y="4.5" width="19" height="23" rx="2.5" fill="#7c2d12" stroke={OUT} strokeWidth="1.5" />
      <line x1="11" y1="4.5" x2="11" y2="27.5" stroke="#451a03" strokeWidth="1.5" />
      <rect x="14" y="9" width="9" height="5" rx="1" fill="#fde68a" stroke={OUT} strokeWidth="0.8" />
      <path d="M26 21 V31 L23.5 29 L21 31 V21" fill="#dc2626" stroke={OUT} strokeWidth="0.8" />
    </>
  ),
  debug: (
    <>
      <path d="M6 26 L17 15" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
      <path d="M17 15 C15 10 19 5 25 6 L21.5 9.5 L23 13 L26.5 14.5 L30 11 C30.5 17 25 21 21 19 Z" fill="#94a3b8" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
    </>
  ),
  target: (
    <>
      <circle cx="16" cy="16" r="11.5" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="7" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" />
      <circle cx="16" cy="16" r="2.8" fill="#fef2f2" />
    </>
  ),
  sword: (
    <>
      <path d="M25 5 L27 7 L14 20 L11 17 Z" fill="#cbd5e1" stroke={OUT} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 14 L18 23" stroke="#ca8a04" strokeWidth="3" strokeLinecap="round" />
      <path d="M11 21 L6 26" stroke="#78350f" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="5.5" cy="26.5" r="2" fill="#eab308" stroke={OUT} strokeWidth="0.9" />
    </>
  ),
  helmet: (
    <>
      <path d="M7 18 C7 9 11 6 16 6 C21 6 25 9 25 18 Z" fill="#94a3b8" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="5" y="17.5" width="22" height="4.5" rx="2" fill="#64748b" stroke={OUT} strokeWidth="1.4" />
      <path d="M12 22 V26 M20 22 V26" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  gloves: (
    <>
      <path d="M10 27 V15 C10 13.5 12 13.5 12 15 V8 C12 6.4 14.4 6.4 14.4 8 V7 C14.4 5.4 16.8 5.4 16.8 7 V8 C16.8 6.6 19.2 6.6 19.2 8.2 V10 C19.2 8.8 21.4 8.8 21.4 10.4 V20 L20 27 Z" fill="#a8896a" stroke={OUT} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M10 23 H20.8" stroke={OUT} strokeOpacity="0.6" strokeWidth="1.6" />
    </>
  ),
  boots: (
    <>
      <path d="M10 5 H18 V17 C21 18 26 19 26 23.5 V25 H9.5 Z" fill="#a8896a" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="8.5" y="24.5" width="18.5" height="3" rx="1.2" fill="#5b4a3a" />
    </>
  ),
  ring: (
    <>
      <circle cx="16" cy="19" r="7.5" fill="none" stroke="#ca8a04" strokeWidth="3.2" />
      <path d="M16 5 L20 9 L16 13 L12 9 Z" fill="#7dd3fc" stroke={OUT} strokeWidth="1.2" strokeLinejoin="round" />
    </>
  ),
  trinket: (
    <>
      <path d="M9 5 C10 11 13 14 16 15 C19 14 22 11 23 5" fill="none" stroke="#a8896a" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="21" r="6" fill="#ca8a04" stroke={OUT} strokeWidth="1.5" />
      <circle cx="16" cy="21" r="2.4" fill="#fde68a" />
    </>
  ),
  scroll: (
    <>
      <path d="M8 7 H24 V25 H8 Z" fill="#e7d9b4" stroke={OUT} strokeWidth="1.4" />
      <rect x="6" y="4.5" width="20" height="4.5" rx="2.2" fill="#c9b27c" stroke={OUT} strokeWidth="1.2" />
      <rect x="6" y="23" width="20" height="4.5" rx="2.2" fill="#c9b27c" stroke={OUT} strokeWidth="1.2" />
      <path d="M11 13 H21 M11 16.5 H21 M11 20 H18" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  shield: (
    <>
      <path d="M16 4 L26 8 V15 C26 22 21.5 26.5 16 28.5 C10.5 26.5 6 22 6 15 V8 Z" fill="#64748b" stroke={OUT} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 7 L23 10 V15 C23 20 19.8 23.5 16 25.2 Z" fill="#94a3b8" />
      <path d="M16 7 V25.2 M9 14 H23" stroke="#ca8a04" strokeWidth="1.8" />
    </>
  ),
  spark: (
    <>
      <path d="M16 3 L19 13 L29 16 L19 19 L16 29 L13 19 L3 16 L13 13 Z" fill="#fcd34d" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2.5" fill="#fffbeb" />
    </>
  ),
  warning: (
    <>
      <path d="M16 4 L29 27 H3 Z" fill="#f59e0b" stroke={OUT} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 12 V19" stroke={OUT} strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="16" cy="23.5" r="1.6" fill={OUT} />
    </>
  ),
  bolt: (
    <>
      <path d="M18 3 L7 18 H15 L13 29 L25 14 H17 Z" fill="#fde047" stroke={OUT} strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),
  chat: (
    <>
      <path d="M5 7 H27 V21 H14 L8 26 V21 H5 Z" fill="#d6cbb8" stroke={OUT} strokeWidth="1.6" strokeLinejoin="round" />
      <line x1="10" y1="12" x2="22" y2="12" stroke="#57534e" strokeWidth="2" strokeLinecap="round" />
      <line x1="10" y1="16" x2="18" y2="16" stroke="#57534e" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  ping: (
    <>
      <path d="M16 4 C10.5 4 7 8 7 13 C7 19.5 16 28 16 28 C16 28 25 19.5 25 13 C25 8 21.5 4 16 4 Z" fill="#2dd4bf" stroke={OUT} strokeWidth="1.6" />
      <circle cx="16" cy="13" r="3.5" fill="#0f172a" />
    </>
  ),
  gather: (
    <>
      <circle cx="16" cy="16" r="10" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
      <circle cx="16" cy="16" r="3.5" fill="#38bdf8" stroke={OUT} strokeWidth="1" />
      <path d="M16 3 V9 M16 23 V29 M3 16 H9 M23 16 H29" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  help: (
    <>
      <rect x="12" y="5" width="8" height="22" rx="2" fill="#ef4444" stroke={OUT} strokeWidth="1.4" />
      <rect x="5" y="12" width="22" height="8" rx="2" fill="#ef4444" stroke={OUT} strokeWidth="1.4" />
    </>
  ),
  move: (
    <>
      <path d="M6 22 Q12 10 24 10" fill="none" stroke="#2dd4bf" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="3 3" />
      <polygon points="22,6 28,10 22,14" fill="#2dd4bf" stroke={OUT} strokeWidth="1" />
      <circle cx="6" cy="22" r="2.8" fill="#e2e8f0" stroke={OUT} strokeWidth="1" />
    </>
  ),
  trade: (
    <>
      <path d="M5 12 H24 M19 7 L25 12 L19 17" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 21 H8 M13 16 L7 21 L13 26" fill="none" stroke="#2dd4bf" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  save: (
    <>
      <path d="M6 5 H22 L27 10 V27 H6 Z" fill="#475569" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="10" y="5" width="10" height="8" fill="#cbd5e1" stroke={OUT} strokeWidth="1" />
      <rect x="9" y="17" width="14" height="10" rx="1" fill="#e2e8f0" stroke={OUT} strokeWidth="1" />
    </>
  ),
  close: (
    <>
      <path d="M8 8 L24 24 M24 8 L8 24" stroke="#e2e8f0" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
  check: (
    <>
      <path d="M6 17 L13 24 L26 9" fill="none" stroke="#4ade80" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  crown: (
    <>
      <path d="M4 23 L6 10 L12 16 L16 7 L20 16 L26 10 L28 23 Z" fill="#eab308" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="5" y="23" width="22" height="4" rx="1" fill="#ca8a04" stroke={OUT} strokeWidth="1.2" />
    </>
  ),
  heart: (
    <>
      <path d="M16 27 C16 27 5 19.5 5 12 C5 8 8 5.5 11.5 5.5 C13.8 5.5 15.3 7 16 8.5 C16.7 7 18.2 5.5 20.5 5.5 C24 5.5 27 8 27 12 C27 19.5 16 27 16 27 Z" fill="#dc2626" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  eye: (
    <>
      <path d="M3 16 C7 9 11.5 7 16 7 C20.5 7 25 9 29 16 C25 23 20.5 25 16 25 C11.5 25 7 23 3 16 Z" fill="#e2e8f0" stroke={OUT} strokeWidth="1.6" />
      <circle cx="16" cy="16" r="4.5" fill="#0d9488" stroke={OUT} strokeWidth="1.2" />
      <circle cx="16" cy="16" r="2" fill="#0f172a" />
    </>
  ),
  potion: (
    <>
      <rect x="13" y="4" width="6" height="4" rx="1" fill="#92400e" stroke={OUT} strokeWidth="1.2" />
      <path d="M13 8 H19 L21 13 C25 15 26 20 24 24 C22 27 10 27 8 24 C6 20 7 15 11 13 Z" fill="#ef4444" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M11 18 C11 15 13 14 15 14" fill="none" stroke="#fecaca" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  chevronDown: (
    <>
      <path d="M7 12 L16 21 L25 12" fill="none" stroke="#d6cbb8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  chevronUp: (
    <>
      <path d="M7 20 L16 11 L25 20" fill="none" stroke="#d6cbb8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  clsWarrior: (
    <>
      <path d="M16 3 L27 7 C27 17 23 24 16 29 C9 24 5 17 5 7 Z" fill="#7f1d1d" stroke={OUT} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 6.5 L24 9.4 C24 17 21 22 16 25.6 C11 22 8 17 8 9.4 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="1" />
      <path d="M16 8 V24 M9.5 14 H22.5" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  clsMage: (
    <>
      <line x1="9" y1="28" x2="20" y2="9" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
      <line x1="9" y1="28" x2="20" y2="9" stroke={OUT} strokeWidth="0.6" />
      <path d="M18 11 C16 8 18 4 21 4 C24 4 26.5 6.5 25 10 C23.5 13 20 13 18 11 Z" fill="#7c3aed" stroke={OUT} strokeWidth="1.2" />
      <circle cx="21.5" cy="7.8" r="2.6" fill="#c4b5fd" stroke="#ede9fe" strokeWidth="0.8" />
      <path d="M26 15 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1 l2 -1 Z" fill="#e9d5ff" />
    </>
  ),
  clsRogue: (
    <>
      <path d="M6 26 L19 9 L23 5 L22 10 L9 28 Z" fill="#cbd5e1" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M19 9 L22 10" stroke="#64748b" strokeWidth="1" />
      <path d="M5 21 L11 27" stroke="#78350f" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M16 28 C20 25 25 24 28 26 C26 20 21 18 17 20 Z" fill="#334155" stroke={OUT} strokeWidth="1.1" />
    </>
  ),
  clsHuntress: (
    <>
      <path d="M9 4 C20 8 20 24 9 28" fill="none" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
      <path d="M9 4 C20 8 20 24 9 28" fill="none" stroke={OUT} strokeWidth="0.6" />
      <line x1="9" y1="4" x2="9" y2="28" stroke="#e7e5e4" strokeWidth="1" />
      <line x1="5" y1="16" x2="27" y2="16" stroke="#d6d3d1" strokeWidth="1.8" />
      <path d="M27 16 L22.5 13 L22.5 19 Z" fill="#94a3b8" stroke={OUT} strokeWidth="0.8" />
      <path d="M5 16 L3 13.5 M5 16 L3 18.5 M7 16 L5 13.5 M7 16 L5 18.5" stroke="#16a34a" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  clsDuelist: (
    <>
      <path d="M5 5 L23 23" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M27 5 L9 23" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M21 25 C21 21 25 21 25 25 M11 25 C11 21 7 21 7 25" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
      <path d="M23 23 L27 27 M9 23 L5 27" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  clsCleric: (
    <>
      <circle cx="16" cy="16" r="11" fill="#fde68a" fillOpacity="0.25" stroke="#fbbf24" strokeWidth="1.4" />
      <path d="M16 5 V27 M7.5 13 H24.5" stroke="#fef3c7" strokeWidth="4" strokeLinecap="round" />
      <path d="M16 5 V27 M7.5 13 H24.5" stroke="#d97706" strokeWidth="1.2" strokeLinecap="round" />
    </>
  ),
  rgSewers: (
    <>
      <path d="M16 4 C20 10 24 14 24 19 A8 8 0 0 1 8 19 C8 14 12 10 16 4 Z" fill="#0f766e" stroke={OUT} strokeWidth="1.4" />
      <path d="M12 19 A4 4 0 0 0 16 23" fill="none" stroke="#99f6e4" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22 8 C26 7 28 9 28 12 C25 13 23 11 22 8 Z" fill="#4d7c0f" stroke={OUT} strokeWidth="0.9" />
    </>
  ),
  rgPrison: (
    <>
      <rect x="4" y="9" width="10" height="7" rx="3.5" fill="none" stroke="#94a3b8" strokeWidth="2.6" />
      <rect x="11" y="13" width="10" height="7" rx="3.5" fill="none" stroke="#cbd5e1" strokeWidth="2.6" />
      <rect x="18" y="17" width="10" height="7" rx="3.5" fill="none" stroke="#94a3b8" strokeWidth="2.6" />
    </>
  ),
  rgCaves: (
    <>
      <path d="M16 3 L22 12 L19 28 L13 28 L10 12 Z" fill="#22d3ee" fillOpacity="0.55" stroke="#a5f3fc" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M16 3 L16 28 M10 12 L22 12" stroke="#0e7490" strokeWidth="0.9" />
      <path d="M6 28 L8 18 L12 28 Z M26 28 L24 20 L21 28 Z" fill="#0891b2" stroke={OUT} strokeWidth="0.9" />
    </>
  ),
  rgMetropolis: (
    <>
      <path d="M5 28 V12 L16 5 L27 12 V28 Z" fill="#a16207" stroke={OUT} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 28 V19 A4 4 0 0 1 20 19 V28" fill="#1c1917" stroke="#fbbf24" strokeWidth="1.2" />
      <path d="M5 12 H27" stroke="#fde68a" strokeWidth="1.6" />
      <circle cx="16" cy="9.5" r="1.6" fill="#fde68a" />
    </>
  ),
  rgHalls: (
    <>
      <path d="M16 3 C19 9 25 12 24 20 C23.5 25 20 28 16 28 C12 28 8.5 25 8 20 C7.5 15 11 12 12 8 C14 11 14 13 16 14 C17 10 16 7 16 3 Z" fill="#dc2626" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M16 15 C18 18 20 19 19.5 22.5 C19 25 17.5 26 16 26 C14 26 12.6 24.6 12.6 22.5 C12.6 20 15 18.5 16 15 Z" fill="#fbbf24" />
    </>
  ),
  omFlooded: (
    <>
      <path d="M3 13 Q7.5 9 12 13 T21 13 T30 13" fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M3 20 Q7.5 16 12 20 T21 20 T30 20" fill="none" stroke="#0ea5e9" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M3 27 Q7.5 23 12 27 T21 27 T30 27" fill="none" stroke="#0369a1" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  omDarkness: (
    <>
      <path d="M20 4 A12 12 0 1 0 28 22 A10 10 0 0 1 20 4 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="11" cy="14" r="1.3" fill="#e2e8f0" />
      <circle cx="15" cy="21" r="0.9" fill="#cbd5e1" />
    </>
  ),
  omSwarm: (
    <>
      <path d="M5 22 C5 15 11 12 17 13 C21 13 24 15 25 18 L29 19 L25 21 C23 24 19 25 14 25 C9 25 5 24 5 22 Z" fill="#78716c" stroke={OUT} strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="21" cy="12.5" r="2.6" fill="#a8a29e" stroke={OUT} strokeWidth="1" />
      <circle cx="24" cy="17.5" r="1" fill="#fca5a5" />
      <path d="M5 22 C2 22 2 27 6 27" fill="none" stroke="#a8a29e" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  omTreasure: (
    <>
      <path d="M9 6 H23 L28 13 L16 28 L4 13 Z" fill="#f472b6" fillOpacity="0.7" stroke="#fbcfe8" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M4 13 H28 M9 6 L12 13 L16 28 L20 13 L23 6" fill="none" stroke="#9d174d" strokeWidth="1" />
    </>
  ),
  omHaunted: (
    <>
      <path d="M7 28 V15 A9 9 0 0 1 25 15 V28 L22 25 L19 28 L16 25 L13 28 L10 25 Z" fill="#e2e8f0" fillOpacity="0.85" stroke="#94a3b8" strokeWidth="1.3" strokeLinejoin="round" />
      <ellipse cx="12.5" cy="15.5" rx="1.8" ry="2.6" fill="#1e293b" />
      <ellipse cx="19.5" cy="15.5" rx="1.8" ry="2.6" fill="#1e293b" />
    </>
  ),
  trash: (
    <>
      <path d="M6 9 H26" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 9 V6 C12 5 13 4.5 14 4.5 H18 C19 4.5 20 5 20 6 V9" fill="none" stroke="#94a3b8" strokeWidth="2" />
      <path d="M9 9 L10.5 26 C10.6 27 11.4 27.5 12.4 27.5 H19.6 C20.6 27.5 21.4 27 21.5 26 L23 9 Z" fill="#475569" stroke={OUT} strokeWidth="1.4" />
      <line x1="13.5" y1="13" x2="14" y2="23" stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="18.5" y1="13" x2="18" y2="23" stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
};

export const UiIcon: React.FC<{ name: UiIconName; size?: number; className?: string }> = ({ name, size = 18, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    className={`spd-ui-icon ${className ?? ''}`}
    aria-hidden="true"
    focusable="false"
    style={{ verticalAlign: 'middle', flexShrink: 0 }}
  >
    {GLYPHS[name]}
  </svg>
);

/** Drawn icons for the emoji that come from game data (class, region and floor omen tables). */
export const CLASS_ICON: Record<string, UiIconName> = {
  warrior: 'clsWarrior',
  mage: 'clsMage',
  rogue: 'clsRogue',
  huntress: 'clsHuntress',
  duelist: 'clsDuelist',
  cleric: 'clsCleric',
};
export const REGION_ICON: Record<string, UiIconName> = {
  sewers: 'rgSewers',
  prison: 'rgPrison',
  caves: 'rgCaves',
  metropolis: 'rgMetropolis',
  halls: 'rgHalls',
};
export const OMEN_ICON: Record<string, UiIconName> = {
  flooded: 'omFlooded',
  darkness: 'omDarkness',
  swarm: 'omSwarm',
  treasure: 'omTreasure',
  haunted: 'omHaunted',
};
