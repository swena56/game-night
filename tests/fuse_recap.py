"""Feedback #2389: the explosion recap matches the next round and tracks elimination order."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
r = server.Room('TEST')
ps = [r.add_player(f'P{i}') for i in range(4)]
r.switch_game('fuse')
r.start()
g = r.game
now = g.fuse_end
first = g.carrier
with r.cond:
    g.explode(now)
recap = g.snapshot(now)['recap']
assert recap['seat'] == first and recap['order'][0]['seat'] == first
assert recap['previousFuse'] == round(g.fuse_len, 2)
expected = recap['nextFuse']
assert expected is not None and recap['arena'] == 'closing'
with r.cond:
    g.frame(now + 3.5)
assert round(g.fuse_len, 2) == expected
assert g.snapshot(now + 3.5)['recap'] == recap
assert g.snapshot(g.paused_until)['recap'] is None
second = g.carrier
with r.cond:
    g.explode(g.fuse_end)
recap = g.snapshot(g.fuse_end)['recap']
assert [x['seat'] for x in recap['order']] == [first, second]
assert all(x['reason'] == 'explosion' for x in recap['order'])
print('Fuse explosion recap checks passed')
