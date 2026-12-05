# Shared UI and representative game accessibility checks

The current browser checks cover the lobby and Tic-Tac-Toe at a 390 px mobile
viewport, including horizontal overflow, labeled search, recommendation focus on
redraw, reduced-motion preference, square labels, and a keyboard move. The dark and
light theme body and muted text colors pass a 4.5:1 contrast check against their
respective shared panel colors.

Light Riders is checked in Chromium with emulated touch and keyboard input, including
the focused Boost button, brake shortcut, touch brake target size, and the brake's
remaining-charge label. Snowball Scramble's practice UI is checked with WebGL and
the 2D fallback, including the throw target size. Marble Rush is checked with two
players, splits, and personal-ghost playback. These checks are in
`tests/multiplayer_browser.js` and `tests/action_games_browser.js`.

The checks exercise representative flows and do not establish WCAG conformance or
replace manual testing with physical touch devices and screen readers. Canvas game
boards in particular need individual accessibility reviews as their controls change.
