# Torchworn interface: how it is put together

Start here before adding or changing a screen. The code is `src/ui/theme.css` (tokens and primitives) and the files below.

| File | What it holds |
| --- | --- |
| `theme.css` | Colour, type, spacing and motion tokens; windows, buttons, tabs, gauges, pips, fields, focus |
| `hud.css` | Everything drawn over the dungeon: status, map, log, action bar, notices, enemy card |
| `items.css` | Slots, backpack, item panel, merchant, full-pack swap |
| `sheets.css` | New run, character sheet, level up, journal |
| `sanctuary.css`, `runEnd.css` | Title, altar, descent; death, endings, summary |
| `styles.css` | Older and rarer screens, and layout of the root. It uses the same tokens. It loads first, so the files above win |

## Colour

- **Obsidian** `--ob-0` to `--ob-3`: surfaces, darkest to lightest.
- **Iron** `--iron`, `--iron-2`: every edge.
- **Bone** `--bone`, `--bone-2`, `--bone-3`: words. `--bone-3` is for things that are off or not chosen.
- **Gold** `--gold`, `--gold-hi`, `--gold-bg`: what can be chosen, what is chosen, and money.
- **Ember**: the torch.
- **Blood, venom, frost, arcane, mind**: facts of play (harm, gain, cold or unknown, magic, sanity). Never decoration.

No raw hex in a component when a token says it. A colour never carries a meaning alone: pair it with a word or a shape (▲ ▼, the
rarity glyphs, the map's dot, diamond and square).

## Type and shape

- Alegreya SC (`--font-display`) for the names of windows, places, people and things. Barlow Semi Condensed (`--font`) for the rest.
  Both are served from `static/fonts` under the Open Font License.
- Corners are 2 or 3 px. One edge per object. Only windows have the gilt corner marks.
- Sentence case. No all-caps labels.

## States

| State | Look |
| --- | --- |
| Rest | iron edge |
| Hover | gold edge |
| Pressed | sinks a pixel |
| Chosen (`aria-pressed`, `.active`, `.selected`) | gilt ground |
| Focus | gold ring, always |
| Disabled | flat, dashed edge, and a reason beside it or in its title |
| Dangerous (`.spd-btn-danger`) | blood edge. Only for what cannot be undone |

Touch targets are 44 px (40 for secondary ones). Animations last 70 to 420 ms, block nothing, and stop under reduced motion.

## Components

- `UiIcon` draws every interface icon and `ItemIcon` every item. Do not put emoji in a component.
  `plainLine` takes the leading emoji off lines that come from the rules.
- `Gauge` and `Pips` (`hud/Gauge.tsx`): a value out of a maximum, and charges you can count.
- `StatusIcon`: one glyph per status.
- `ActButton`: a weapon art or class action, with its charges, key and the reason when it can't be used.
- `ItemDetails`: the only place an item is described. The backpack, merchant and swap all use it, and put their own buttons around it.
- `.tw-tabs` and `.tw-tab`: tabs. `.tw-option`: a tick or radio with an explanation. `.tw-tally`: a list of figures.

## Things to know

- Torchworn has no mana. What would be mana is the charges of staves, cloaks, the psalter and weapon arts, and they show as pips on
  the button that spends them.
- The player is never told how many floors there are before they have finished a full run (`shouldShowConventionalDepth`).
- React draws the interface from the engine's state and never changes it: actions go through `dispatchCoopOrLocal`.
- The map redraws only when its `version` key changes. If you draw something new on it, add it to the key in `App.tsx`.
- Layout follows the size of the game's own box (`@container spd`), not the window: it also runs inside Game Night's frame.

`tests/shattered_ui_shots.js` takes the same set of screens on four screen sizes and lists what overflows or is too small to tap.

Before and after pictures of the 1.1.0 rebuild are in `docs/ui-overhaul/`.
