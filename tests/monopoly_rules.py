"""Checks for property development, rent, jail and complete bot games."""
import random
import sys
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from games.monopoly import Monopoly
from games.base import GameError

class Player:
    def __init__(self, ident):
        self.id=ident; self.name=ident; self.g=SimpleNamespace(); self.eliminated=False; self.bot='normal'
class Room:
    def __init__(self):
        self.settings={}; self.players={p.id:p for p in (Player('a'),Player('b'))}; self.order=list(self.players); self.phase='playing'; self.turn=None
    def begin_turn(self, ident): self.turn=ident
    def advance(self):
        self.turn=next(i for i in self.order[self.order.index(self.turn)+1:]+self.order[:self.order.index(self.turn)+1] if not self.players[i].eliminated)
    def add_log(self,*args): pass
    def finish(self,winner,text): self.phase='over'; self.winner=winner.id if winner else None

def setup(seed=1):
    r=Room(); g=Monopoly(r); r.game=g; g.start(list(r.players.values()),random.Random(seed)); return r,g

r,g=setup(); a=r.players['a']; b=r.players['b']
g.owners.update({1:'a',3:'a'}); assert g.rent(1,7)==4
g.act(a,{'type':'build','property':1}); assert g.buildings[1]==1 and g.rent(1,7)==10
try: g.act(a,{'type':'build','property':1}); raise AssertionError('uneven building allowed')
except GameError: pass
g.act(a,{'type':'build','property':3})
for _ in range(4):
    g.act(a,{'type':'build','property':1}); g.act(a,{'type':'build','property':3})
assert g.buildings[1]==5 and g.rent(1,7)==250
try: g.act(a,{'type':'mortgage','property':1}); raise AssertionError('mortgaged developed group')
except GameError: pass
for seed in range(10):
    r,g=setup(seed)
    for turn in range(10000):
        if r.phase=='over': break
        g.bot_turn(r.players[r.turn])
    assert r.phase=='over', f'bot game did not finish, seed {seed}'
print('Monopoly rules and ten bot games: OK')

# Declining a property starts an auction; the winner pays and play returns to the roller.
r,g=setup(); a,b=r.players['a'],r.players['b']; a.g.position=1; g.stage='buy'
g.act(a,{'type':'decline'}); assert g.stage=='auction' and r.turn=='a'
g.act(a,{'type':'bid','amount':20}); assert r.turn=='b'
g.act(b,{'type':'bid','amount':30}); assert r.turn=='a'
g.act(a,{'type':'pass'}); assert g.owners[1]=='b' and b.g.money==1470 and r.turn=='a' and g.stage=='end'
# An accepted offer transfers properties and both sides of the cash consideration.
g.owners[3]='a'; g.act(a,{'type':'trade','target':'b','give':3,'receive':1,'cash':10,'request':20})
assert r.turn=='b' and g.stage=='trade'
g.act(b,{'type':'accept_trade'}); assert g.owners[1]=='a' and g.owners[3]=='b' and a.g.money==1510 and b.g.money==1460 and r.turn=='a'
print('Auction and trade: OK')
# Timeouts resolve the active phase instead of stranding the table.
r,g=setup(); a,b=r.players['a'],r.players['b']; a.g.position=1; g.stage='buy'
g.on_timeout(); assert g.stage=='auction'
g.on_timeout(); assert r.turn=='b'
g.on_timeout(); assert g.stage=='end' and r.turn=='a' and 1 not in g.owners
# A departed auction bidder is removed, preserving the auction and eventual winner.
r,g=setup(); a,b=r.players['a'],r.players['b']; c=Player('c'); r.players['c']=c; r.order.append('c'); g.seats.append('c'); c.g.money=1500; c.g.position=0; c.g.jail=0
a.g.position=1; g.stage='buy'; g.act(a,{'type':'decline'}); g.act(a,{'type':'bid','amount':20}); g.on_leave(b)
assert r.turn=='c' and g.stage=='auction'; g.act(c,{'type':'pass'}); assert g.owners[1]=='a' and r.turn=='a'
print('Timeouts and departures: OK')

# Cards are dealt in deck order, return to the bottom, and held jail cards stay out.
from games.monopoly import CHANCE, CHEST
r,g=setup(); a,b=r.players['a'],r.players['b']; a.g.position=7
g.decks['chance']=[7]+[i for i in range(len(CHANCE)) if i!=7]
g.land(a); assert a.g.jail_cards==[('chance',7)] and 7 not in g.decks['chance']
a.g.position=10; a.g.jail=1; g.stage='roll'; g.act(a,{'type':'use_jail_card'})
assert a.g.jail==0 and not a.g.jail_cards and g.decks['chance'][-1]==7
# Back three spaces can draw Community Chest, without collecting GO.
a.g.position=36; g.decks['chance']=[8]+[i for i in g.decks['chance'] if i!=8]; g.decks['chest']=[1]+[i for i in g.decks['chest'] if i!=1]
before=a.g.money; g.land(a); assert a.g.position==33 and a.g.money==before+200
# Chance railroad advance doubles rent and passes GO when appropriate.
a.g.position=36; g.owners[5]='b'; g.decks['chance']=[3]+[i for i in g.decks['chance'] if i!=3]
before=a.g.money; g.land(a); assert a.g.position==5 and a.g.money==before+200-50 and b.g.money==1550
# Paying the jail fee does not consume the player's roll.
a.g.position=10; a.g.jail=1; g.stage='roll'; before=a.g.money; g.act(a,{'type':'pay_jail'})
assert a.g.jail==0 and a.g.money==before-50 and g.stage=='roll'
print('Card decks and jail choices: OK')
# A small debt sells only the minimum needed, preserving the rest of the estate.
r,g=setup(); a,b=r.players['a'],r.players['b']; g.owners.update({1:'a',3:'a',5:'a'}); g.buildings.update({1:2,3:2}); a.g.money=5
g.pay(a,10,b)
assert a.g.money==20 and sum(g.buildings.values())==3 and not g.mortgaged
# The optional unlimited setting is honoured past the normal turn limit.
r,g=setup(); a=r.players['a']; g.s['turn_limit']=0; g.turn_count=399; g.stage='end'; g.act(a,{'type':'end'})
assert r.phase=='playing' and g.turn_count==400
print('Liquidation and game-length setting: OK')
# One roll can move to a card and then again: both segments reach the client.
r,g=setup(); a=r.players['a']; a.g.position=34; g.roll_id=9; g.move_to(a,36)
g.decks['chance']=[8]+[i for i in g.decks['chance'] if i!=8]; g.decks['chest']=[1]+[i for i in g.decks['chest'] if i!=1]
g.land(a); assert [(x['from'],x['to']) for x in g.move['path']]==[(34,36),(36,33)] and g.move['path'][1]['jump']
print('Card movement path: OK')
# Trades can exchange several properties or buy a property for cash alone.
r,g=setup(); a,b=r.players['a'],r.players['b']; g.owners.update({1:'a',3:'a',6:'b'})
g.act(a,{'type':'trade','target':'b','give':[1,3],'receive':[6],'cash':0,'request':25}); g.act(b,{'type':'accept_trade'})
assert g.owners[1]=='b' and g.owners[3]=='b' and g.owners[6]=='a' and a.g.money==1525
g.act(a,{'type':'trade','target':'b','give':[],'receive':[1],'cash':50,'request':0}); g.act(b,{'type':'accept_trade'})
assert g.owners[1]=='a' and a.g.money==1475
print('Multiple-property and cash trades: OK')
# A bot proposes one mutually completing swap, and does not repeat a rejected offer.
r,g=setup(); a,b=r.players['a'],r.players['b']; g.owners.update({1:'a',3:'b',6:'b',8:'b',9:'a'}); g.stage='end'
assert g.bot_trade(a) and g.stage=='trade' and g.trade['give']==[9] and g.trade['receive']==[3]
g.act(b,{'type':'reject_trade'}); assert not g.bot_trade(a)
# An accepting bot obtains a colour set for both sides.
r,g=setup(); a,b=r.players['a'],r.players['b']; g.owners.update({1:'a',3:'b',6:'b',8:'b',9:'a'}); g.stage='end'
assert g.bot_trade(a); g.bot_turn(b); assert g.owns_group(a,1) and g.owns_group(b,6)
print('Bot set-completing trades: OK')

# The current bidder can raise cash without ending their auction turn.
r,g=setup(); a,b=r.players['a'],r.players['b']; g.owners[3]='a'; a.g.position=6; g.stage='buy'
g.act(a,{'type':'decline'}); before=a.g.money
try: g.act(b,{'type':'mortgage','property':3}); raise AssertionError('out-of-turn mortgage allowed')
except GameError: pass
g.act(a,{'type':'mortgage','property':3})
assert r.turn=='a' and g.stage=='auction' and a.g.money==before+30 and 3 in g.mortgaged
assert g.history[-1]['players']['a']['cash']==a.g.money and 'mortgage' in g.history[-1]['event']
try: g.act(a,{'type':'mortgage','property':3}); raise AssertionError('duplicate mortgage allowed')
except GameError: pass
g.act(a,{'type':'bid','amount':before+30}); assert r.turn=='b'
# Existing saved games have no history until their next successful action.
r,g=setup(); del g.history; g.act(r.players['a'],{'type':'roll'}); assert len(g.view(r.players['a'])['monopoly']['history'])==1
print('Auction mortgages and statistics history: OK')

# Monopoly achievements / badges (#537).
r,g=setup(); awarded=[]; r.award=lambda p,gid,key,**kw: awarded.append((p.id if hasattr(p,'id') else p, gid, key))
a,b=r.players['a'],r.players['b']
# Monopolist + Hotelier
g.owners[1]='a'; a.g.position=3; g.stage='buy'; g.act(a,{'type':'buy'})
assert ('a','monopoly','monopolist') in awarded
g.buildings[1]=4; g.buildings[3]=4; g.act(a,{'type':'build','property':1})
assert ('a','monopoly','hotelier') in awarded
# Rail baron
g.owners.update({5:'a',15:'a',25:'a'}); a.g.position=35; g.stage='buy'; g.act(a,{'type':'buy'})
assert ('a','monopoly','rail_baron') in awarded
# Bargain hunter (auction win below list price)
a.g.position=6; g.stage='buy'; g.act(a,{'type':'decline'})
g.act(a,{'type':'bid','amount':25}); g.act(b,{'type':'pass'})
assert ('a','monopoly','auction_shark') in awarded
# Big rent (>= $500)
g.owners.update({37:'a',39:'a'}); g.buildings[39]=3; b.g.money=2000; b.g.position=39; g.land(b)
assert ('a','monopoly','landlord') in awarded
# Lucky break (doubles out of jail)
a.g.jail=1; g.stage='roll'; g.rng=type('R',(),{'randint':lambda self,lo,hi:3})()
g.act(a,{'type':'roll'})
assert ('a','monopoly','jailbird') in awarded
# Real estate tycoon (win with >= $3,000 net worth)
a.g.money=3500; b.g.money=10; g.owners={1:'a',3:'a'}; g.buildings={}; g.pay(b,500,a)
assert ('a','monopoly','tycoon') in awarded
assert {'monopolist','hotelier','rail_baron','landlord','auction_shark','tycoon','jailbird'} <= set(Monopoly.badges)
# A swap must evaluate sets after both sides' properties have changed hands.
r,g=setup(); awarded=[]; r.award=lambda p,gid,key,**kw: awarded.append((p.id, key))
a,b=r.players['a'],r.players['b']; g.owners.update({1:'a',3:'b'})
g.act(a,{'type':'trade','target':'b','give':[1],'receive':[3]}); g.act(b,{'type':'accept_trade'})
assert not awarded and g.owners[1]=='b' and g.owners[3]=='a'
print('Monopoly achievements: OK')

# The roster reports the same estate valuation used for the turn-limit winner,
# and automatic debt liquidation explains each sale and mortgage in the log.
r,g=setup(); a=r.players['a']; logs=[]; r.add_log=lambda text,*args: logs.append(text)
g.owners.update({1:'a',3:'a',5:'a'}); g.buildings.update({1:1,3:1}); a.g.money=0
g.doubles=2
v=g.view(a)['monopoly']
assert v['doubles']==2 and v['players']['a']['worth']==g.net_worth(a)
g.pay(a,80)
assert len([x for x in logs if 'automatically sold' in x])==2
assert any('automatically mortgaged' in x for x in logs)
assert g.view(a)['monopoly']['players']['a']['worth']==g.net_worth(a)

# Bots spend jail cards or a modest fee, recover mortgaged deeds, and select
# legal development with the best immediate rent gain per dollar.
r,g=setup(); a=r.players['a']; a.g.jail=1; a.g.jail_cards=[('chance',7)]
g.decks['chance'].remove(7); g.bot_turn(a)
assert not a.g.jail and not a.g.jail_cards and 7 in g.decks['chance']
a.g.jail=1; g.bot_turn(a); assert not a.g.jail and a.g.money==1450
g.stage='end'; g.owners={1:'a',3:'a',16:'a',18:'a',19:'a'}; g.mortgaged=[1]
g.bot_trade=lambda p: False
g.bot_turn(a); assert 1 not in g.mortgaged
g.bot_turn(a); assert g.buildings.get(19)==1

# A bot can trade two missing deeds for one, with cash balancing list prices.
r,g=setup(); a,b=r.players['a'],r.players['b']
g.owners={1:'a',3:'b',6:'b',8:'a',9:'a'}
assert g.bot_trade(a)
assert set(g.trade['give'])=={8,9} and g.trade['receive']==[3]
assert g.trade['request']==160 and g.trade['cash']==0
g.act(b,{'type':'accept_trade'})
assert g.owns_group(a,1) and g.owns_group(b,6)

# Counter-offers reverse the two sides but retain the original turn owner.
r,g=setup(); a,b=r.players['a'],r.players['b']; g.owners={1:'a',6:'b'}; g.stage='end'
g.act(a,{'type':'trade','target':'b','give':[1],'receive':[6],'cash':30,'request':0})
try:
    g.act(b,{'type':'counter_trade','target':'a','give':[1],'receive':[6]})
    raise AssertionError('counter offered a property not owned by the sender')
except GameError: pass
assert g.trade['from']=='a' and r.turn=='b'
g.act(b,{'type':'counter_trade','target':'a','give':[6],'receive':[1],'cash':0,'request':40})
assert g.trade['resume']=='a' and r.turn=='a'
g.act(a,{'type':'accept_trade'})
assert r.turn=='a' and g.stage=='end' and g.owners[1]=='b' and g.owners[6]=='a'
assert a.g.money==1460 and b.g.money==1540

# Declining a counter resumes the original turn even if its recipient sent
# the first proposal; leaving during a counter advances from that same seat.
r,g=setup(); a,b=r.players['a'],r.players['b']; g.owners={1:'a',6:'b'}; g.stage='end'
g.act(a,{'type':'trade','target':'b','give':[1],'receive':[6]})
g.act(b,{'type':'counter_trade','target':'a','give':[6],'receive':[1]})
g.act(a,{'type':'reject_trade'}); assert r.turn=='a' and g.stage=='end'
r,g=setup(); a,b=r.players['a'],r.players['b']; c=Player('c'); c.g.money=1500; c.g.position=0; c.g.jail=0; c.g.jail_cards=[]
r.players['c']=c; r.order.append('c'); g.seats.append('c'); g.owners={1:'a',6:'b'}; g.stage='end'
g.act(a,{'type':'trade','target':'b','give':[1],'receive':[6]})
g.act(b,{'type':'counter_trade','target':'a','give':[6],'receive':[1]})
g.act(a,{'type':'counter_trade','target':'b','give':[1],'receive':[6]})
g.on_leave(a); assert r.turn=='b' and g.stage=='roll' and g.trade is None
