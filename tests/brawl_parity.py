"""Dice Brawl: the browser's preview (outcome() in static/games/brawl.js) agrees with the rules (outcome() in
games/brawl.py) on every hand of five dice, for every fighter, with the specials on and off.

    python3 tests/brawl_parity.py        # needs node; a few seconds
"""
import json
import os
import subprocess
import sys
from itertools import combinations_with_replacement

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from games import brawl as B  # noqa: E402

cases = []
for dice in combinations_with_replacement(range(1, 7), 5):
    for fighter in (None, *B.FIGHTERS):
        for specials in (False, True):
            for guards, missing in (({"a": 0, "b": 3}, 0), ({"a": 2, "b": 1}, 2), ({"a": 7}, -2)):
                args = [list(dice), guards, "a", missing, fighter, specials]
                cases.append([args, B.outcome(*args)])
js = """
const vm = require('node:vm'), fs = require('node:fs');
const c = { UI: {}, document: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync('static/games/brawl.js', 'utf8'), c);
let bad = 0;
for (const [args, want] of JSON.parse(fs.readFileSync(0, 'utf8'))) {
  const got = c.UI.brawl.outcome(...args);
  if (Object.keys(want).some((k) => got[k] !== want[k]) && bad++ < 5) console.log('FAIL', JSON.stringify({ args, want, got }));
}
process.exit(bad ? 1 : 0);
"""
done = subprocess.run(["node", "-e", js], input=json.dumps(cases), text=True, cwd=ROOT)
print("FAIL" if done.returncode else "ok  ", f"browser and server agree on {len(cases)} cases")
sys.exit(done.returncode)
