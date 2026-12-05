"""Near-miss replay captures server positions and rejects actual hits."""
import os,sys,time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import snowball as W
r=server.Room('DODG'); a=r.add_player('Ann'); b=r.add_player('Bo'); r.switch_game('snowball'); r.settings.update(map='meadow', extras=False); r.start()
g=r.game; g.stage='play'; t=time.time()+10
attacker, target=g.kids
attacker.x=attacker.y=0; attacker.fx=1; attacker.fy=0; attacker.giant=1
target.x=2; target.y=1; target.vx=0; target.vy=2
g.record_giant_dodges(t, [])
target.x=1.4; target.y=1.0
g.record_giant_dodges(t+.2, [])
assert g.dodge_candidates and g.best_dodge is None
target.x=4; target.y=4
g.record_giant_dodges(t+.4, [])
clip=g.best_dodge
assert clip and (clip['attacker'],clip['target'])==(0,1) and 0<=clip['gap']<1
assert clip['frames'][0][1][:2] == [0,0]
assert clip['frames'][-1][2][:2] == [1.4,1.0]
assert g.view(a)['snowball']['dodgeReplay'] is None
r.phase='over'; assert g.view(a)['snowball']['dodgeReplay']==clip
# A near encounter followed by a collision is not a dodge.
r.phase='playing'; g.best_dodge=None; g.dodge_candidates={}; target.x=1.4; target.y=1.0
g.record_giant_dodges(t+1, []); assert g.dodge_candidates
g.record_giant_dodges(t+1.1, [(0,1,0,0)])
assert not g.dodge_candidates and g.best_dodge is None
print('snowball replay: closest completed miss, recorded positions, visibility and hit rejection passed')
