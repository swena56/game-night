// Interactive 7-Lesson Beginner's Method Tutorial Engine for 3D Rubik's Cube.
// Exposes window.RubiksTutorial with mathematically verified 3x3 lessons,
// exact move notation parsing, piece focus masking, and localStorage progress.
(function () {
  const STORAGE_KEY = 'gn.rubiks.tutorial.v1';

  // Standard WCA color indices:
  // 0=White, 1=Yellow, 2=Green, 3=Blue, 4=Red, 5=Orange
  const FACE_NORMALS = {
    U: [0, 1, 0], D: [0, -1, 0],
    F: [0, 0, 1], B: [0, 0, -1],
    R: [1, 0, 0], L: [-1, 0, 0],
  };
  const NORMAL_KEY = {
    '0,1,0': 'U', '0,-1,0': 'D',
    '0,0,1': 'F', '0,0,-1': 'B',
    '1,0,0': 'R', '-1,0,0': 'L',
  };
  const AXIS_IDX = { x: 0, y: 1, z: 2 };

  // Singmaster move token -> [axis, layer, dir] using right-hand rule around +axis
  const TOKEN_TO_MOVE = {
    U: ['y', 1, -1], "U'": ['y', 1, 1],
    D: ['y', -1, 1], "D'": ['y', -1, -1],
    F: ['z', 1, -1], "F'": ['z', 1, 1],
    B: ['z', -1, 1], "B'": ['z', -1, -1],
    R: ['x', 1, -1], "R'": ['x', 1, 1],
    L: ['x', -1, 1], "L'": ['x', -1, -1],
    M: ['x', 0, 1], "M'": ['x', 0, -1],
    E: ['y', 0, 1], "E'": ['y', 0, -1],
    S: ['z', 0, -1], "S'": ['z', 0, 1],
  };

  const MOVE_DESCRIPTIONS = {
    U: 'Twist the Top layer clockwise (to the left)',
    "U'": 'Twist the Top layer counter-clockwise (to the right)',
    D: 'Twist the Bottom layer clockwise (to the right)',
    "D'": 'Twist the Bottom layer counter-clockwise (to the left)',
    F: 'Twist the Front face clockwise',
    "F'": 'Twist the Front face counter-clockwise',
    B: 'Twist the Back face clockwise',
    "B'": 'Twist the Back face counter-clockwise',
    R: 'Twist the Right layer up (clockwise)',
    "R'": 'Twist the Right layer down (counter-clockwise)',
    L: 'Twist the Left layer down (clockwise)',
    "L'": 'Twist the Left layer up (counter-clockwise)',
  };

  function parseSeq(str) {
    return str.trim().split(/\s+/).filter(Boolean).map((tok) => {
      const m = TOKEN_TO_MOVE[tok];
      if (!m) throw new Error(`Unknown tutorial move token: ${tok}`);
      return { token: tok, axis: m[0], layer: m[1], dir: m[2] };
    });
  }

  function rotVec(vec, axis, dir) {
    const [x, y, z] = vec;
    if (axis === 'x') return dir === 1 ? [x, -z, y] : [x, z, -y];
    if (axis === 'y') return dir === 1 ? [z, y, -x] : [-z, y, x];
    return dir === 1 ? [-y, x, z] : [y, -x, z];
  }

  // Create a solved 3x3 cube.
  // yellowOnTop=false -> standard White on +Y (U), Yellow on -Y (D), Green on +Z (F), Red on +X (R)
  // yellowOnTop=true  -> flipped around Z (180°): Yellow on +Y (U), White on -Y (D), Green on +Z (F), Orange on +X (R), Red on -X (L)
  function solvedCubies(yellowOnTop = false) {
    const out = [];
    const faceCol = yellowOnTop
      ? { U: 1, D: 0, F: 2, B: 3, R: 5, L: 4 }
      : { U: 0, D: 1, F: 2, B: 3, R: 4, L: 5 };
    for (const x of [-1, 0, 1]) {
      for (const y of [-1, 0, 1]) {
        for (const z of [-1, 0, 1]) {
          if (x === 0 && y === 0 && z === 0) continue;
          const s = {};
          if (y === 1) s.U = faceCol.U;
          if (y === -1) s.D = faceCol.D;
          if (z === 1) s.F = faceCol.F;
          if (z === -1) s.B = faceCol.B;
          if (x === 1) s.R = faceCol.R;
          if (x === -1) s.L = faceCol.L;
          out.push({ p: [x, y, z], s });
        }
      }
    }
    return out;
  }

  function cloneCubies(cubies) {
    return cubies.map((c) => ({ p: [...c.p], s: { ...c.s } }));
  }

  function applyMove(cubies, axis, layer, dir) {
    const idx = AXIS_IDX[axis];
    for (const c of cubies) {
      if (c.p[idx] !== layer) continue;
      c.p = rotVec(c.p, axis, dir);
      const ns = {};
      for (const [fk, col] of Object.entries(c.s)) {
        const nn = rotVec(FACE_NORMALS[fk], axis, dir);
        ns[NORMAL_KEY[nn.join(',')]] = col;
      }
      c.s = ns;
    }
  }

  function isSolved(cubies) {
    const byFace = {};
    for (const c of cubies) {
      for (const [fk, col] of Object.entries(c.s)) {
        if (byFace[fk] === undefined) byFace[fk] = col;
        else if (byFace[fk] !== col) return false;
      }
    }
    return Object.keys(byFace).length === 6;
  }

  // Piece focus predicates: determine whether a cubie's sticker set belongs to the lesson's focus
  // (using the cubie's intrinsic colors so dimmed/focused status moves WITH the piece as you twist!)
  function hasColor(stickers, col) {
    return Object.values(stickers).includes(col);
  }
  function isCenter(stickers) {
    return Object.keys(stickers).length === 1;
  }
  function isEdge(stickers) {
    return Object.keys(stickers).length === 2;
  }

  // The 7 Classic Beginner's Layer-by-Layer Lessons
  const LESSONS = [
    {
      id: 'cross',
      num: 1,
      title: 'The White Cross',
      short: 'White Cross',
      badge: 'Step 1 of 7',
      yellowOnTop: false,
      algorithm: "D' F F",
      summary: 'Centers never move! Start by matching all 4 White edges with both the White center and their side centers.',
      tip: 'Line up the Green side of the White-Green edge under the Green center, then flip it 180° up to the top.',
      // Focus on centers + White edges
      focusPiece: (s) => isCenter(s) || (isEdge(s) && hasColor(s, 0)),
    },
    {
      id: 'corners',
      num: 2,
      title: 'White Corners (Right Trigger)',
      short: 'White Corners',
      badge: 'Step 2 of 7',
      yellowOnTop: true,
      algorithm: "R U R' U'",
      summary: 'Flip Yellow to the top! Learn the most important 4-move pattern in cubing: R U R\' U\' (the Right-Hand Trigger).',
      tip: 'Place a White corner directly above its home slot on the right, then repeat R U R\' U\' until it drops cleanly into the bottom layer.',
      // Focus on centers + all White pieces (entire first layer)
      focusPiece: (s) => isCenter(s) || hasColor(s, 0),
    },
    {
      id: 'middle',
      num: 3,
      title: 'Middle Layer Edges',
      short: 'Middle Layer',
      badge: 'Step 3 of 7',
      yellowOnTop: true,
      algorithm: "U R U' R' U' F' U F",
      summary: 'Slot a non-Yellow edge from the top layer into the right side of the middle layer without disturbing the White base.',
      tip: 'Notice the rhythm: push the edge away (U), lift & drop the right corner (R U\' R\'), then restore it from the front (U\' F\' U F).',
      // Focus on first two layers (all pieces without Yellow) + centers
      focusPiece: (s) => isCenter(s) || !hasColor(s, 1),
    },
    {
      id: 'ycross',
      num: 4,
      title: 'The Yellow Cross',
      short: 'Yellow Cross',
      badge: 'Step 4 of 7',
      yellowOnTop: true,
      algorithm: "F R U R' U' F'",
      summary: 'Form a Yellow Cross on top using one 6-move pattern: Front clockwise, Right-Hand Trigger, Front counter-clockwise.',
      tip: 'Hold a horizontal Yellow line across the top, then do F (R U R\' U\') F\'. If you see an L-shape or dot, repeat it!',
      // Focus on F2L + Yellow edges (dim Yellow corners so the cross pops clearly)
      focusPiece: (s) => isCenter(s) || !hasColor(s, 1) || isEdge(s),
    },
    {
      id: 'yedges',
      num: 5,
      title: 'Align Yellow Edges',
      short: 'Yellow Edges',
      badge: 'Step 5 of 7',
      yellowOnTop: true,
      algorithm: "R U R' U R U U R' U",
      summary: 'Match the side colors of the 4 Yellow Cross edges to their centers using the classic Sune algorithm.',
      tip: 'Keep the two already-matched edges at the Back and Right, then perform Sune to swap the Front and Left edges into place.',
      focusPiece: (s) => isCenter(s) || !hasColor(s, 1) || isEdge(s),
    },
    {
      id: 'ycorners_pos',
      num: 6,
      title: 'Position Yellow Corners',
      short: 'Corner Spots',
      badge: 'Step 6 of 7',
      yellowOnTop: true,
      algorithm: "U R U' L' U R' U' L",
      summary: 'Cycle the 3 misplaced Yellow corners into their correct spots (orientation comes in the final step).',
      tip: 'Keep one corner that is already in its right home at Front-Right, then alternate Top, Right, and Left turns to cycle the other three.',
      focusPiece: () => true,
    },
    {
      id: 'ycorners_orient',
      num: 7,
      title: 'Twist Final Corners & Solve!',
      short: 'Final Solve',
      badge: 'Step 7 of 7',
      yellowOnTop: true,
      algorithm: "R' D' R D R' D' R D U R' D' R D R' D' R D R' D' R D R' D' R D U'",
      summary: 'The grand finale! Twist each unsolved Yellow corner at Front-Right using R\' D\' R D, then turn ONLY the Top face (U) to bring the next corner in.',
      tip: 'Don\'t panic if the bottom looks scrambled halfway through—finish the full R\' D\' R D cycle and everything snaps back together!',
      focusPiece: () => true,
    },
  ];

  // Build starting cubies for a lesson by applying the exact inverse of its solution sequence to a solved cube.
  // This mathematically guarantees that executing `lesson.steps` reaches the solved state!
  function buildLessonState(lesson) {
    const steps = parseSeq(lesson.algorithm);
    const cubies = solvedCubies(lesson.yellowOnTop);
    for (let i = steps.length - 1; i >= 0; i--) {
      const m = steps[i];
      applyMove(cubies, m.axis, m.layer, -m.dir);
    }
    return { cubies, steps };
  }

  function loadCompleted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = JSON.parse(raw || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveCompleted(set) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch {}
  }

  function createSession() {
    const completed = loadCompleted();
    let idx = LESSONS.findIndex((l) => !completed.has(l.id));
    if (idx < 0) idx = 0;

    let cubies = [];
    let steps = [];
    let stepIndex = 0;
    let history = [];
    let wrongMoves = 0;
    let focusEnabled = true;
    let feedback = '';
    let feedbackTone = 'info'; // 'info' | 'good' | 'warn'
    let done = false;

    function loadLesson(newIdx) {
      idx = Math.max(0, Math.min(LESSONS.length - 1, newIdx));
      const lesson = LESSONS[idx];
      const built = buildLessonState(lesson);
      cubies = built.cubies;
      steps = built.steps;
      stepIndex = 0;
      history = [];
      wrongMoves = 0;
      done = false;
      feedback = lesson.tip;
      feedbackTone = 'info';
      return snapshot();
    }

    function expectedMove() {
      if (done || wrongMoves > 0 || stepIndex >= steps.length) return null;
      return steps[stepIndex];
    }

    // Apply a user or demo move: checks whether it matches the expected move (or undoes a wrong move!)
    function applyTurn(axis, layer, dir) {
      if (done) return { accepted: false, status: 'done', snap: snapshot() };

      // If the user previously made a wrong move and just manually reversed it, recover cleanly!
      if (wrongMoves > 0 && history.length > 0) {
        const prev = history[history.length - 1];
        if (prev.axis === axis && prev.layer === layer && prev.dir === -dir) {
          applyMove(cubies, axis, layer, dir);
          history.pop();
          wrongMoves--;
          if (wrongMoves === 0) {
            const next = expectedMove();
            feedback = next ? `Back on track! Next: ${next.token} — ${MOVE_DESCRIPTIONS[next.token] || ''}` : 'Back on track!';
            feedbackTone = 'good';
          }
          return { accepted: true, status: 'recovered', snap: snapshot() };
        }
      }

      const exp = expectedMove();
      applyMove(cubies, axis, layer, dir);
      history.push({ axis, layer, dir });

      if (exp && exp.axis === axis && exp.layer === layer && exp.dir === dir) {
        stepIndex++;
        if (stepIndex >= steps.length || isSolved(cubies)) {
          done = true;
          completed.add(LESSONS[idx].id);
          saveCompleted(completed);
          feedback = idx < LESSONS.length - 1
            ? `Awesome! You mastered ${LESSONS[idx].title}. Ready for Step ${idx + 2}?`
            : '🎉 Incredible! You completed all 7 steps and solved the entire Rubik\'s Cube!';
          feedbackTone = 'good';
          return { accepted: true, status: 'completed', snap: snapshot() };
        }
        const nxt = steps[stepIndex];
        feedback = `Nice! Next: ${nxt.token} — ${MOVE_DESCRIPTIONS[nxt.token] || ''}`;
        feedbackTone = 'good';
        return { accepted: true, status: 'advanced', snap: snapshot() };
      }

      wrongMoves++;
      feedback = 'Not quite that slice — tap ↩ Undo (or swipe it back) to get back on track!';
      feedbackTone = 'warn';
      return { accepted: true, status: 'wrong', snap: snapshot() };
    }

    function undo() {
      if (!history.length || done) return null;
      const last = history.pop();
      applyMove(cubies, last.axis, last.layer, -last.dir);
      if (wrongMoves > 0) {
        wrongMoves--;
      } else if (stepIndex > 0) {
        stepIndex--;
      }
      if (wrongMoves === 0) {
        const nxt = expectedMove();
        feedback = nxt ? `Next: ${nxt.token} — ${MOVE_DESCRIPTIONS[nxt.token] || ''}` : LESSONS[idx].tip;
        feedbackTone = 'info';
      }
      return { axis: last.axis, layer: last.layer, dir: -last.dir, snap: snapshot() };
    }

    function toggleFocus() {
      focusEnabled = !focusEnabled;
      return snapshot();
    }

    function snapshot() {
      const lesson = LESSONS[idx];
      const next = expectedMove();
      return {
        index: idx,
        total: LESSONS.length,
        lesson,
        lessons: LESSONS.map((l, i) => ({
          id: l.id, num: l.num, short: l.short, title: l.title,
          done: completed.has(l.id), active: i === idx,
        })),
        completedCount: completed.size,
        cubies: cloneCubies(cubies),
        steps,
        stepIndex,
        nextMove: next,
        nextDesc: next ? (MOVE_DESCRIPTIONS[next.token] || '') : '',
        wrongMoves,
        canUndo: history.length > 0 && !done,
        focusEnabled,
        feedback,
        feedbackTone,
        done,
      };
    }

    loadLesson(idx);

    return {
      loadLesson,
      applyTurn,
      undo,
      reset: () => loadLesson(idx),
      nextLesson: () => loadLesson(Math.min(LESSONS.length - 1, idx + 1)),
      prevLesson: () => loadLesson(Math.max(0, idx - 1)),
      toggleFocus,
      snapshot,
    };
  }

  window.RubiksTutorial = {
    LESSONS,
    MOVE_DESCRIPTIONS,
    parseSeq,
    buildLessonState,
    applyMove,
    isSolved,
    createSession,
  };
})();
