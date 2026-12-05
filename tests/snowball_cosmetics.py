"""Outfit state is validated, shared and survives practice-to-match reset."""
import os,sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError
r=server.Room('LOOK'); a=r.add_player('Ann'); b=r.add_player('Bo'); r.switch_game('snowball'); r.settings.update(drill='aim',map='meadow'); r.start(); g=r.game
assert g.view(b)['snowball']['k'][0][23:25] == [0,0]
g.on_input(a, {'cosmetic':{'scarf':2, 'trail':3}})
assert g.view(b)['snowball']['k'][0][23:25] == [2,3]
for value in ({'scarf':True,'trail':0}, {'scarf':4,'trail':0}, {'scarf':1}, 'red', {'scarf':1,'trail':1,'extra':1}):
    try: g.on_input(a, {'cosmetic':value})
    except GameError: continue
    raise AssertionError(f'accepted invalid cosmetic {value!r}')
g.finish_drill(g.go_at)
with r.cond: g.frame(g.drill_result_at + .01)
assert g.view(b)['snowball']['k'][0][23:25] == [2,3]
print('snowball cosmetics: validation, shared state and practice transition passed')
