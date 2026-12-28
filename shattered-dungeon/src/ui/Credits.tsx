/** Settings' last lines: what leaves this device, and whose work the game stands on (their licences ask for these notices). */
import React from 'react';

const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

/** Every package in the built files, with the copyright line from its own licence. tests/credits.test.ts keeps it whole. */
export const MIT_PARTS: [name: string, copyright: string][] = [
  ['three.js', 'Copyright © 2010-2025 three.js authors'],
  ['React, React DOM and Scheduler', 'Copyright (c) Meta Platforms, Inc. and affiliates.'],
  ['Socket.IO client, Engine.IO client and their parsers', 'Copyright (c) 2014-present Guillermo Rauch and Socket.IO contributors'],
  ['component-emitter', 'Copyright (c) 2014 Component contributors <dev@component.io>'],
];

/** The GPL asks that whoever gets the game can also get its licence and its source. */
export const LICENCE_URL = '/games/shattered-LICENSE.txt';
export const SOURCE_URL = 'https://github.com/swena56/game-night/tree/main/shattered-dungeon';

export const Credits: React.FC = () => (
  <>
    <details className="spd-about" data-testid="about-privacy">
      <summary>What leaves this device</summary>
      <ul>
        <li>Your saved runs, settings, journal and play notes are kept in this browser.</li>
        <li>The daily and weekly boards get a run only when you press the button to send it: the name you type, the hero and dungeon, your moves and the score. Everyone can see the name and score.</li>
        <li>Played from Game Night, even alone, the room gets your hero, floor, health, gold, kills, score and result as you go. In a party the server also gets your name, every move and what you write, and keeps the game so people can come back to it. When a party's run ends, the server notes how long people waited for one another and why, and it counts how many games of each mode were started: no names, rooms or moves.</li>
        <li>On a Game Night server at home, the game also sends that server notes on faults, memory and graphics.</li>
        <li>Torchworn has no adverts and no trackers. Game Night keeps its own record of games played.</li>
      </ul>
    </details>
    <details className="spd-about" data-testid="about-credits">
      <summary>Credits and licences</summary>
      <p>Torchworn is its own program, inspired by Shattered Pixel Dungeon by Evan Debenham, which grew from Pixel Dungeon by Oleg Dolya. Its weapon damage and strength rules and some item names follow Shattered Pixel Dungeon's. It isn't connected with either.</p>
      <p>Copyright © 2026 the Torchworn authors. Torchworn is free software under the GNU General Public License, version 3: you may share and change it under the same terms. It comes with no warranty. <a href={LICENCE_URL} target="_blank" rel="noopener noreferrer">Read the licence</a> or <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">get the source code</a>.</p>
      <p>Lettering: Alegreya SC (Copyright 2011 The Alegreya Project Authors) and Barlow Semi Condensed (Copyright 2017 The Barlow Project Authors), under the SIL Open Font License 1.1. The licence comes with the fonts and is at openfontlicense.org.</p>
      <p>Built with these, under the MIT License:</p>
      <ul>{MIT_PARTS.map(([name, copyright]) => <li key={name}><strong>{name}</strong><br />{copyright}</li>)}</ul>
      <p className="spd-about-legal">{MIT}</p>
    </details>
  </>
);
