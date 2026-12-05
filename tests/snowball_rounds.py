"""Three-life rounds, safe relocation, scoring and match completion."""
import math,os,sys,time
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import snowball as W
from games.base import GameError
r=server.Room('ROND'); a=r.add_player('Ann'); b=r.add_player('Bo'); r.switch_game('snowball'); r.settings.update(mode='rounds',teams=True,map='meadow'); r.start()
g=r.game; g.stage='play'; t=time.time()+20
assert g.round_mode and not g.teams and not g.extras
A,B=g.kids; A.x,A.y=-8,5; B.x,B.y=8,5
A.pips=2; old=(A.x,A.y); g.hit(0,1,1,t)
assert A.lives==2 and A.respawn_at==t+W.FROZEN and g.active(0)
g.move(.01,t+W.FROZEN+.1)
assert math.hypot(A.x-old[0],A.y-old[1])>=3 and A.respawn_at==0
assert all(g.forts[i]<=0 or W.seg_hits_rect(A.x,A.y,A.x,A.y,W.fort_rect(f),W.BODY) is None for i,f in enumerate(g.fort_xy))
# Zero lives removes the player from the round but not from the room.
B.lives=1; B.pips=2; g.hit(1,0,1,t+5)
assert B.lives==0 and not g.active(1) and not b.eliminated
try: g.on_input(b,{'throw':'tap'}); raise AssertionError('out player sent input')
except GameError: pass
with r.cond: assert g.tick_rounds(t+6)
assert g.round_no==2 and g.stage=='countdown' and A.points==1 and B.lives==3 and g.active(1)
# Win a second round and award the match to Ann.
g.stage='play'; B.lives=1; B.pips=2; g.hit(1,0,1,t+10)
with r.cond: assert g.tick_rounds(t+11)
assert r.phase=='over' and r.winner==a.id and a.wins==1
print('snowball rounds: lives, safe respawn, elimination, reset and match victory passed')

# Cover destroyed in the previous round is restored before spawn positions
# are chosen, so a newly restored fort cannot enclose a respawning player.
r=server.Room('FRTS'); a=r.add_player('Ann'); b=r.add_player('Bo'); r.switch_game('snowball'); r.settings.update(mode='rounds',map='meadow'); r.start(); g=r.game; g.stage='play'
g.forts[0]=0; g.kids[1].lives=0
original=g.respawn_spot
seen=[]
def check_restored(i):
    seen.append(g.forts[0])
    return original(i)
g.respawn_spot=check_restored
with r.cond: g.tick_rounds(time.time()+20)
assert seen and all(hp==W.FORT_HP for hp in seen)
print('snowball rounds: restored forts are considered before respawning')

# At the time limit, a tied number of lives draws a round. Three tied rounds
# end the match as a draw instead of awarding an arbitrary seat a win.
r=server.Room('TIES'); a=r.add_player('Ann'); b=r.add_player('Bo'); r.switch_game('snowball'); r.settings.update(mode='rounds',map='meadow'); r.start(); g=r.game
for number in range(1,4):
    g.stage='play'
    with r.cond: assert g.tick_rounds(g.end_at + .01)
    if number<3: assert r.phase=='playing' and g.round_no==number+1
assert r.phase=='over' and r.winner is None and r.history[-1]['draw']
assert a.wins==b.wins==0
print('snowball rounds: equal lives at the time limit produce fair draws')

# Even if all random samples fall on the old location, a grid fallback finds
# an open location rather than silently respawning in place.
from unittest.mock import patch
r=server.Room('GRID'); a=r.add_player('Ann'); b=r.add_player('Bo'); r.switch_game('snowball'); r.settings.update(mode='rounds',map='meadow'); r.start(); g=r.game
g.kids[0].x=g.kids[0].y=0; g.kids[1].x,g.kids[1].y=8,5
with patch.object(g.rng,'uniform',return_value=0):
    x,y=g.respawn_spot(0)
assert math.hypot(x,y)>=3 and all(g.forts[i]<=0 or W.seg_hits_rect(x,y,x,y,W.fort_rect(f),W.BODY+.1) is None for i,f in enumerate(g.fort_xy))
print('snowball rounds: deterministic fallback finds a different clear spawn')
